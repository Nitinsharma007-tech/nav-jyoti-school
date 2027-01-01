import io
import time
from typing import Optional, Tuple
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseUpload, MediaIoBaseDownload
from app.core.config import settings

SCOPES = [
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/spreadsheets",
]
FOLDER_MIME = "application/vnd.google-apps.folder"
_FOLDER_CACHE: dict[tuple[str, str], str] = {}
MAX_STORAGE_BYTES = 14 * 1024 * 1024 * 1024  # 14 GB hard cap (1 GB safety buffer under 15 GB)
_QUOTA_CACHE: dict = {"ts": 0.0, "data": None}


def gdrive_enabled() -> bool:
    return bool(
        settings.GDRIVE_ROOT_FOLDER_ID
        and settings.GDRIVE_CLIENT_ID
        and settings.GDRIVE_CLIENT_SECRET
        and settings.GDRIVE_REFRESH_TOKEN
    )


def _get_drive_service():
    creds = Credentials(
        token=None,
        refresh_token=settings.GDRIVE_REFRESH_TOKEN,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=settings.GDRIVE_CLIENT_ID,
        client_secret=settings.GDRIVE_CLIENT_SECRET,
    )
    if not creds.valid:
        creds.refresh(Request())
    return build("drive", "v3", credentials=creds, cache_discovery=False)


def _find_child_folder(service, parent_id: str, name: str) -> Optional[str]:
    safe_name = name.replace("'", "\\'")
    q = (
        f"name = '{safe_name}' and '{parent_id}' in parents "
        f"and mimeType = '{FOLDER_MIME}' and trashed = false"
    )
    res = service.files().list(q=q, fields="files(id, name)", pageSize=5).execute()
    files = res.get("files", [])
    return files[0]["id"] if files else None


def _get_or_create_child_folder(service, parent_id: str, name: str) -> str:
    cache_key = (parent_id, name)
    if cache_key in _FOLDER_CACHE:
        return _FOLDER_CACHE[cache_key]
    existing = _find_child_folder(service, parent_id, name)
    if existing:
        _FOLDER_CACHE[cache_key] = existing
        return existing
    meta = {
        "name": name,
        "mimeType": FOLDER_MIME,
        "parents": [parent_id],
    }
    created = service.files().create(body=meta, fields="id").execute()
    _FOLDER_CACHE[cache_key] = created["id"]
    return created["id"]


def ensure_gdrive_folder_path(folder_path: str) -> str:
    """Create nested folders inside GDRIVE_ROOT_FOLDER_ID and return leaf folder ID."""
    service = _get_drive_service()
    parent_id = settings.GDRIVE_ROOT_FOLDER_ID
    for segment in (folder_path or "").split("/"):
        seg = segment.strip()
        if seg:
            parent_id = _get_or_create_child_folder(service, parent_id, seg)
    return parent_id


def upload_bytes_to_gdrive(
    contents: bytes,
    filename: str,
    mime_type: str,
    folder_path: str,
    make_public: bool = False,
) -> str:
    """Upload file bytes into the target Google Drive folder and return Drive file ID."""
    service = _get_drive_service()
    folder_id = ensure_gdrive_folder_path(folder_path)
    media = MediaIoBaseUpload(io.BytesIO(contents), mimetype=mime_type or "application/octet-stream", resumable=False)
    meta = {
        "name": filename,
        "parents": [folder_id],
    }
    uploaded = service.files().create(body=meta, media_body=media, fields="id").execute()
    file_id = uploaded["id"]
    if make_public:
        try:
            service.permissions().create(
                fileId=file_id,
                body={"type": "anyone", "role": "reader"},
            ).execute()
        except Exception:
            pass
    return file_id


def download_gdrive_file(file_id: str) -> Tuple[bytes, str, str]:
    """Download file bytes, mimeType, and name from Google Drive."""
    service = _get_drive_service()
    meta = service.files().get(fileId=file_id, fields="name, mimeType").execute()
    req = service.files().get_media(fileId=file_id)
    buf = io.BytesIO()
    downloader = MediaIoBaseDownload(buf, req)
    done = False
    while not done:
        _, done = downloader.next_chunk()
    return buf.getvalue(), meta.get("mimeType") or "application/octet-stream", meta.get("name") or "file"


def move_gdrive_folder(old_path: str, new_path: str) -> None:
    """Move/rename a student's Google Drive folder from old_path to new_path if it exists."""
    service = _get_drive_service()
    old_parts = [p.strip() for p in (old_path or "").split("/") if p.strip()]
    new_parts = [p.strip() for p in (new_path or "").split("/") if p.strip()]
    if not old_parts or not new_parts:
        return

    # Walk to old_path without creating missing folders
    curr_id = settings.GDRIVE_ROOT_FOLDER_ID
    old_parent_id = curr_id
    for part in old_parts:
        old_parent_id = curr_id
        found = _find_child_folder(service, curr_id, part)
        if not found:
            # Old folder doesn't exist in Drive yet; just ensure new folder exists
            ensure_gdrive_folder_path(new_path)
            return
        curr_id = found

    old_folder_id = curr_id
    new_parent_path = "/".join(new_parts[:-1])
    new_leaf_name = new_parts[-1]
    new_parent_id = ensure_gdrive_folder_path(new_parent_path)

    update_kwargs: dict = {"fileId": old_folder_id, "body": {"name": new_leaf_name}, "fields": "id"}
    if new_parent_id != old_parent_id:
        update_kwargs["addParents"] = new_parent_id
        update_kwargs["removeParents"] = old_parent_id
    service.files().update(**update_kwargs).execute()


def delete_gdrive_folder(folder_path: str, cleanup_empty_parent: bool = True) -> None:
    """Trash/delete a folder in Google Drive and remove its parent class folder if empty."""
    service = _get_drive_service()
    parts = [p.strip() for p in (folder_path or "").split("/") if p.strip()]
    if not parts:
        return

    curr_id = settings.GDRIVE_ROOT_FOLDER_ID
    parent_id = curr_id
    parent_parent_id = curr_id
    for idx, part in enumerate(parts):
        found = _find_child_folder(service, curr_id, part)
        if not found:
            return
        if idx == len(parts) - 1:
            parent_id = curr_id
        elif idx == len(parts) - 2:
            parent_parent_id = curr_id
        curr_id = found

    service.files().delete(fileId=curr_id).execute()
    _FOLDER_CACHE.pop((parent_id, parts[-1]), None)

    if cleanup_empty_parent and len(parts) >= 2 and parent_id != settings.GDRIVE_ROOT_FOLDER_ID:
        children = service.files().list(
            q=f"'{parent_id}' in parents and trashed = false",
            fields="files(id)",
            pageSize=1,
        ).execute().get("files", [])
        if not children:
            service.files().delete(fileId=parent_id).execute()
            _FOLDER_CACHE.pop((parent_parent_id, parts[-2]), None)


def get_gdrive_storage_usage(force_refresh: bool = False) -> Optional[dict]:
    """Fetch Google Drive account storageQuota (cached for 60s)."""
    if not gdrive_enabled():
        return None
    now = time.time()
    if not force_refresh and _QUOTA_CACHE["data"] and (now - _QUOTA_CACHE["ts"]) < 60:
        return _QUOTA_CACHE["data"]
    service = _get_drive_service()
    about = service.about().get(fields="storageQuota(limit, usage, usageInDrive, usageInDriveTrash)").execute()
    quota = about.get("storageQuota", {})
    used_bytes = int(quota.get("usage", 0))
    drive_limit = int(quota.get("limit", 15 * 1024 * 1024 * 1024))
    effective_limit = min(MAX_STORAGE_BYTES, drive_limit) if drive_limit > 0 else MAX_STORAGE_BYTES
    data = {
        "used_bytes": used_bytes,
        "limit_bytes": effective_limit,
        "drive_total_bytes": drive_limit,
    }
    _QUOTA_CACHE["ts"] = now
    _QUOTA_CACHE["data"] = data
    return data


def invalidate_quota_cache() -> None:
    _QUOTA_CACHE["ts"] = 0.0
    _QUOTA_CACHE["data"] = None
