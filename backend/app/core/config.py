import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")

    PROJECT_NAME: str = "Nav Jyoti Sr. Sec. School API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "navjyoti_school_super_secret_jwt_key_2026_secure")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Database URL: defaults to local SQLite file or PostgreSQL in production via env
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./navjyoti.db")

    # Uploads directory
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "uploads")
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024  # 10 MB

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"
    ]

    # School Contact Settings
    SCHOOL_NAME: str = "Nav Jyoti Sr. Sec. School"
    SCHOOL_EMAIL: str = "navjyoti.samalkha@gmail.com"
    SCHOOL_LOCATION: str = "Samalkha, Karnal, Haryana, India"
    DIRECTOR_NAME: str = "Mr. Pawan Kumar"
    PRINCIPAL_NAME: str = "Mrs. Sulekha Sharma"

    # Email notification settings (Optional)
    SMTP_SERVER: str = os.getenv("SMTP_SERVER", "")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
    SMTP_ENABLED: bool = False

settings = Settings()
