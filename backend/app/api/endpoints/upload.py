import os
import uuid
import boto3
from botocore.config import Config as BotoConfig
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query
from app.core.config import settings
from app.core.storage import build_folder_key
from app.core.security import get_current_active_admin
from app.models.user import User

router = APIRouter()

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_DOC_EXTENSIONS = {".pdf", ".doc", ".docx"}
ALLOWED_EXTENSIONS = ALLOWED_IMAGE_EXTENSIONS.union(ALLOWED_DOC_EXTENSIONS)


def _r2_enabled() -> bool:
    return bool(
        settings.R2_ACCOUNT_ID
        and settings.R2_ACCESS_KEY_ID
        and settings.R2_SECRET_ACCESS_KEY
        and settings.R2_BUCKET_NAME
        and settings.R2_PUBLIC_URL
    )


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

    # Read and validate size
    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum allowed limit of {settings.MAX_UPLOAD_SIZE // (1024 * 1024)} MB."
        )

    # Generate secure unique name and organized subfolder (images / documents / custom)
    unique_name = f"{uuid.uuid4().hex}{ext_lower}"
    clean_folder = build_folder_key(folder) if folder.strip() else ("images" if ext_lower in ALLOWED_IMAGE_EXTENSIONS else "documents")
    object_key = f"{clean_folder}/{unique_name}"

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
