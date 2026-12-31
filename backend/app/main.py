import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.storage import ensure_base_upload_folders
from app.api.api import api_router
from app.initial_data import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Executing startup database initialization...")
    init_db()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Official REST API for Nav Jyoti Sr. Sec. School, Samalkha, Karnal, Haryana",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Uploads directory and pre-create organized school/student folders
ensure_base_upload_folders()
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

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
