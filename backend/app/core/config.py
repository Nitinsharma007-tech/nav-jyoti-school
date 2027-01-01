import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")

    PROJECT_NAME: str = "Nav Jyoti Sr. Sec. School API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "navjyoti_school_super_secret_jwt_key_2026_secure")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    def validate_production_security(self) -> None:
        if self.ENVIRONMENT.lower() == "production":
            if self.SECRET_KEY == "navjyoti_school_super_secret_jwt_key_2026_secure" or len(self.SECRET_KEY) < 32:
                raise RuntimeError("PRODUCTION BLOCKED: Set a strong 32+ char SECRET_KEY in environment variables.")
            if self.ADMIN_PASSWORD == "admin123":
                raise RuntimeError("PRODUCTION BLOCKED: Change the default ADMIN_PASSWORD before deploying.")

    # Staff / Admin Portal Initial Sign-In Credentials
    ADMIN_USERNAME: str = "admin"
    ADMIN_EMAIL: str = "navjyoti.samalkha@gmail.com"
    ADMIN_FULL_NAME: str = "School Administrator"
    ADMIN_PASSWORD: str = "admin123"
    
    # Database URL: defaults to local SQLite file or PostgreSQL in production via env
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./navjyoti.db")

    # Uploads directory
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "uploads")
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024  # 10 MB

    # Cloudflare R2 Cloud Storage (Optional - falls back to local UPLOAD_DIR if unset)
    R2_ACCOUNT_ID: str = ""
    R2_ACCESS_KEY_ID: str = ""
    R2_SECRET_ACCESS_KEY: str = ""
    R2_BUCKET_NAME: str = ""
    R2_PUBLIC_URL: str = ""

    # Google Drive Cloud Storage (Optional - OAuth2 Refresh Token)
    GDRIVE_ROOT_FOLDER_ID: str = ""
    GDRIVE_CLIENT_ID: str = ""
    GDRIVE_CLIENT_SECRET: str = ""
    GDRIVE_REFRESH_TOKEN: str = ""
    GSHEETS_FEE_SPREADSHEET_ID: str = ""

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

    def effective_cors_origins(self) -> List[str]:
        if self.ENVIRONMENT.lower() == "production":
            return [o for o in self.BACKEND_CORS_ORIGINS if o != "*"]
        return self.BACKEND_CORS_ORIGINS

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

    # WhatsApp Auto-Send Configuration (Meta Cloud API or Local Bridge)
    WHATSAPP_PROVIDER: str = "meta"  # "meta" or "bridge"
    WHATSAPP_PHONE_NUMBER_ID: str = ""
    WHATSAPP_ACCESS_TOKEN: str = ""
    WHATSAPP_API_VERSION: str = "v21.0"
    WHATSAPP_BRIDGE_URL: str = ""

settings = Settings()
