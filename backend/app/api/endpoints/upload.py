import os
import re
import uuid
import boto3
from botocore.config import Config as BotoConfig
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query, Header, Request
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.core.storage import build_folder_key
from app.core.gdrive import (
    gdrive_enabled,
    upload_bytes_to_gdrive,
    download_gdrive_file,
    get_gdrive_storage_usage,
    invalidate_quota_cache,
    MAX_STORAGE_BYTES,
)
from app.core.security import get_current_active_admin, has_admin_or_signed_access
from app.models.user import User

router = APIRouter()

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_DOC_EXTENSIONS = {".pdf", ".doc", ".docx"}
ALLOWED_EXTENSIONS = ALLOWED_IMAGE_EXTENSIONS.union(ALLOWED_DOC_EXTENSIONS)


def _validate_file_magic(ext_lower: str, contents: bytes) -> bool:
    if len(contents) < 4:
        return False
    if ext_lower in {".jpg", ".jpeg"}:
        return contents.startswith(b"\xff\xd8\xff")
    if ext_lower == ".png":
        return contents.startswith(b"\x89PNG\r\n\x1a\n")
    if ext_lower == ".webp":
        return contents[:4] == b"RIFF" and contents[8:12] == b"WEBP"
    if ext_lower == ".pdf":
        return contents.startswith(b"%PDF-")
    if ext_lower == ".docx":
        return contents.startswith(b"PK\x03\x04")
    if ext_lower == ".doc":
        return contents.startswith(b"\xd0\xcf\x11\xe0")
    return False


def _safe_header_filename(name: str) -> str:
    return re.sub(r"[^a-zA-Z0-9._ -]+", "_", name or "file")[:120]


def _r2_enabled() -> bool:
    return bool(
        settings.R2_ACCOUNT_ID
        and settings.R2_ACCESS_KEY_ID
        and settings.R2_SECRET_ACCESS_KEY
        and settings.R2_BUCKET_NAME
        and settings.R2_PUBLIC_URL
    )


def _compute_storage_status(force_refresh: bool = False) -> dict:
    used_bytes = 0
    limit_bytes = MAX_STORAGE_BYTES
    provider = "local"

    if gdrive_enabled():
        try:
            q = get_gdrive_storage_usage(force_refresh=force_refresh)
            if q:
                used_bytes = q["used_bytes"]
                limit_bytes = q["limit_bytes"]
                provider = "gdrive"
        except Exception:
            pass

    if provider == "local" and os.path.isdir(settings.UPLOAD_DIR):
        for root, _, files in os.walk(settings.UPLOAD_DIR):
            for f in files:
                try:
                    used_bytes += os.path.getsize(os.path.join(root, f))
                except OSError:
                    pass

    used_gb = round(used_bytes / (1024 ** 3), 3)
    limit_gb = round(limit_bytes / (1024 ** 3), 2)
    percent_used = round(min(100.0, (used_bytes / limit_bytes) * 100.0), 1) if limit_bytes > 0 else 0.0
    return {
        "provider": provider,
        "used_bytes": used_bytes,
        "limit_bytes": limit_bytes,
        "used_gb": used_gb,
        "limit_gb": limit_gb,
        "percent_used": percent_used,
        "warning": percent_used >= 80.0,
        "limit_reached": used_bytes >= limit_bytes,
    }


@router.get("/storage-status")
def get_storage_status(admin: User = Depends(get_current_active_admin)):
    """Return current Google Drive / local upload storage usage against the 14 GB cap."""
    return _compute_storage_status()


@router.post("/")
async def upload_file(
    file: UploadFile = File(...),
    folder: str = Query(default=""),
    admin: User = Depends(get_current_active_admin)
):
    # Validate filename and extension
    filename = file.filename or "upload"
    _, ext = os.path.splitext(filename)
    ext_lower = ext.lower()

    if ext_lower not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File extension '{ext_lower}' not allowed. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Read and validate size and magic bytes
    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum allowed limit of {settings.MAX_UPLOAD_SIZE // (1024 * 1024)} MB."
        )
    if not _validate_file_magic(ext_lower, contents):
        raise HTTPException(
            status_code=400,
            detail=f"File contents do not match '{ext_lower}' format."
        )

    # Enforce 14 GB storage limit before saving
    status_info = _compute_storage_status()
    if status_info["used_bytes"] + len(contents) > status_info["limit_bytes"]:
        raise HTTPException(
            status_code=507,
            detail=f"Storage limit of {status_info['limit_gb']} GB reached ({status_info['used_gb']} GB used). Free up space in Google Drive before uploading."
        )

    # Generate secure unique name and organized subfolder (images / documents / custom)
    unique_name = f"{uuid.uuid4().hex}{ext_lower}"
    clean_folder = build_folder_key(folder) if folder.strip() else ("images" if ext_lower in ALLOWED_IMAGE_EXTENSIONS else "documents")
    object_key = f"{clean_folder}/{unique_name}"

    # Upload to Google Drive if configured (and keep local Data/ folder copy in sync)
    if gdrive_enabled():
        try:
            local_dir = os.path.join(settings.UPLOAD_DIR, *clean_folder.split("/"))
            os.makedirs(local_dir, exist_ok=True)
            with open(os.path.join(local_dir, filename or unique_name), "wb") as lf:
                lf.write(contents)
            is_public_school_asset = clean_folder.startswith("school_management")
            file_id = upload_bytes_to_gdrive(
                contents=contents,
                filename=filename or unique_name,
                mime_type=file.content_type or "application/octet-stream",
                folder_path=clean_folder,
                make_public=is_public_school_asset,
            )
            invalidate_quota_cache()
            url_path = f"/api/upload/gdrive/public/{file_id}" if is_public_school_asset else f"/api/upload/gdrive/{file_id}"
            return {
                "filename": unique_name,
                "original_name": filename,
                "url": url_path,
                "size_bytes": len(contents),
                "storage": "gdrive+local",
            }
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Google Drive upload failed: {exc}")

    # Upload to Cloudflare R2 if configured
    if _r2_enabled():
        try:
            s3 = boto3.client(
                "s3",
                endpoint_url=f"https://{settings.R2_ACCOUNT_ID}.r2.cloudflarestorage.com",
                aws_access_key_id=settings.R2_ACCESS_KEY_ID,
                aws_secret_access_key=settings.R2_SECRET_ACCESS_KEY,
                config=BotoConfig(signature_version="s3v4"),
                region_name="auto",
            )
            s3.put_object(
                Bucket=settings.R2_BUCKET_NAME,
                Key=object_key,
                Body=contents,
                ContentType=file.content_type or "application/octet-stream",
            )
            public_url = f"{settings.R2_PUBLIC_URL.rstrip('/')}/{object_key}"
            return {
                "filename": unique_name,
                "original_name": filename,
                "url": public_url,
                "size_bytes": len(contents),
                "storage": "r2",
            }
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Cloudflare R2 upload failed: {exc}")

    # Fallback: Local upload directory (organized into subfolders)
    target_dir = os.path.join(settings.UPLOAD_DIR, *clean_folder.split("/"))
    os.makedirs(target_dir, exist_ok=True)
    file_path = os.path.join(target_dir, unique_name)
    with open(file_path, "wb") as f:
        f.write(contents)

    return {
        "filename": unique_name,
        "original_name": filename,
        "url": f"/uploads/{object_key}",
        "size_bytes": len(contents),
        "storage": "local",
    }


@router.get("/gdrive/public/{file_id}")
def serve_public_gdrive_file(file_id: str):
    """Stream a public school_management image/attachment stored in Google Drive."""
    if not gdrive_enabled():
        raise HTTPException(status_code=404, detail="Google Drive storage is not enabled")
    try:
        data, mime_type, filename = download_gdrive_file(file_id)
        return Response(
            content=data,
            media_type=mime_type,
            headers={"Content-Disposition": f'inline; filename="{_safe_header_filename(filename)}"'},
        )
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"File not found in Google Drive: {exc}")


@router.get("/gdrive/{file_id}")
def serve_private_gdrive_file(
    file_id: str,
    request: Request,
    exp: str = Query(default=""),
    sig: str = Query(default=""),
    authorization: str = Header(default=""),
    db: Session = Depends(get_db),
):
    """Stream a private student document/photo stored in Google Drive (admin JWT or signed URL required)."""
    resource = f"/api/upload/gdrive/{file_id}"
    if not has_admin_or_signed_access(resource, authorization, exp, sig, db):
        raise HTTPException(status_code=401, detail="Authentication required to access student documents")
    if not gdrive_enabled():
        raise HTTPException(status_code=404, detail="Google Drive storage is not enabled")
    try:
        data, mime_type, filename = download_gdrive_file(file_id)
        return Response(
            content=data,
            media_type=mime_type,
            headers={"Content-Disposition": f'inline; filename="{_safe_header_filename(filename)}"'},
        )
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"File not found in Google Drive: {exc}")
