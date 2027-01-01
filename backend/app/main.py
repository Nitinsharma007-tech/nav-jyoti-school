import asyncio
import os
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import has_admin_or_signed_access
from app.core.storage import ensure_base_upload_folders, sync_all_storage
from app.core.gsheets_sync import sync_fee_sheet
from app.api.api import api_router
from app.initial_data import init_db


async def _hourly_storage_sync_loop():
    """Background worker that reconciles Neon <-> local Data/ <-> Google Drive & Google Sheets every 1 hour."""
    while True:
        await asyncio.sleep(3600)
        try:
            result = await asyncio.to_thread(sync_all_storage)
            sheet_res = await asyncio.to_thread(sync_fee_sheet, True)
            print(f"[Hourly Storage & Sheet Sync] storage={result} sheet={sheet_res}")
        except Exception as exc:
            print(f"[Hourly Storage Sync Error] {exc}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings.validate_production_security()
    print("Executing startup database initialization...")
    for attempt in range(1, 4):
        try:
            init_db()
            break
        except Exception as exc:
            if attempt == 3:
                raise
            print(f"[Startup DB Retry {attempt}/3] Temporary DB/DNS error: {exc}. Retrying in 2s...")
            time.sleep(2)
    sync_task = asyncio.create_task(_hourly_storage_sync_loop())
    try:
        yield
    finally:
        sync_task.cancel()

is_prod = settings.ENVIRONMENT.lower() == "production"
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Official REST API for Nav Jyoti Sr. Sec. School, Samalkha, Karnal, Haryana",
    openapi_url=None if is_prod else f"{settings.API_V1_STR}/openapi.json",
    docs_url=None if is_prod else f"{settings.API_V1_STR}/docs",
    redoc_url=None if is_prod else f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.effective_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pre-create organized school/student folders and serve with access control
ensure_base_upload_folders()


@app.get("/uploads/{file_path:path}")
def serve_upload_file(
    file_path: str,
    exp: str = Query(default=""),
    sig: str = Query(default=""),
    authorization: str = Header(default=""),
    db: Session = Depends(get_db),
):
    """Serve public school assets openly, while requiring admin auth or signed URL for student files."""
    normalized = file_path.replace("\\", "/").lstrip("/")
    base_dir = os.path.abspath(settings.UPLOAD_DIR)
    target_path = os.path.abspath(os.path.join(base_dir, normalized))
    if not target_path.startswith(base_dir + os.sep) or not os.path.isfile(target_path):
        raise HTTPException(status_code=404, detail="File not found")

    is_public_school = normalized.startswith("school_management/")
    if not is_public_school:
        resource = f"/uploads/{normalized}"
        if not has_admin_or_signed_access(resource, authorization, exp, sig, db):
            raise HTTPException(status_code=401, detail="Authentication required to access private student files")

    return FileResponse(target_path)

# Include API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "institution": settings.SCHOOL_NAME,
        "location": settings.SCHOOL_LOCATION,
        "version": settings.VERSION
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "message": f"Welcome to the official API of {settings.SCHOOL_NAME}, Samalkha.",
        "documentation": f"{settings.API_V1_STR}/docs"
    }
