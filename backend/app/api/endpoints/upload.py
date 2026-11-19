import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.core.config import settings
from app.core.security import get_current_active_admin
from app.models.user import User

router = APIRouter()

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_DOC_EXTENSIONS = {".pdf", ".doc", ".docx"}
ALLOWED_EXTENSIONS = ALLOWED_IMAGE_EXTENSIONS.union(ALLOWED_DOC_EXTENSIONS)

@router.post("/")
async def upload_file(
    file: UploadFile = File(...),
    admin: User = Depends(get_current_active_admin)
):
    # Ensure upload directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # Validate filename and extension
    filename = file.filename
    _, ext = os.path.splitext(filename)
    ext_lower = ext.lower()

    if ext_lower not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File extension '{ext_lower}' not allowed. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Generate secure unique name
    unique_name = f"{uuid.uuid4().hex}{ext_lower}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_name)

    # Read and validate size
    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum allowed limit of {settings.MAX_UPLOAD_SIZE // (1024 * 1024)} MB."
        )

    with open(file_path, "wb") as f:
        f.write(contents)

    return {
        "filename": unique_name,
        "original_name": filename,
        "url": f"/uploads/{unique_name}",
        "size_bytes": len(contents)
    }
