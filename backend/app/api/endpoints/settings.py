from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any

from app.core.database import get_db
from app.core.security import get_current_active_admin
from app.core.config import settings
from app.models.settings import WebsiteSetting
from app.models.user import User
from app.schemas.settings import SettingsUpdate, PublicSettingsResponse

router = APIRouter()

@router.get("/public", response_model=PublicSettingsResponse)
def get_public_settings(db: Session = Depends(get_db)):
    settings_db = {s.key: s.value for s in db.query(WebsiteSetting).all()}
    
    return {
        "school_name": settings_db.get("school_name", settings.SCHOOL_NAME),
        "tagline": settings_db.get("tagline", "Nurturing Minds, Building Character, Inspiring Excellence"),
        "location": settings_db.get("location", settings.SCHOOL_LOCATION),
        "address": settings_db.get("address", "Nav Jyoti Sr. Sec. School Campus, Samalkha, District Karnal, Haryana - 132101, India"),
        "email": settings_db.get("email", settings.SCHOOL_EMAIL),
        "phone": settings_db.get("phone", "+91 (Contact Available on Request)"),
        "office_hours": settings_db.get("office_hours", "Monday to Saturday: 8:00 AM – 2:30 PM (Sunday Closed)"),
        "google_map_embed_url": settings_db.get("google_map_embed_url", "https://maps.google.com"),
        "admission_open": settings_db.get("admission_open", "true").lower() == "true",
        "academic_year": settings_db.get("academic_year", "2026 - 2027"),
        "director_name": settings_db.get("director_name", settings.DIRECTOR_NAME),
        "principal_name": settings_db.get("principal_name", settings.PRINCIPAL_NAME),
    }

@router.get("/")
def get_all_settings_admin(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    return {s.key: s.value for s in db.query(WebsiteSetting).all()}

@router.put("/")
def update_settings_admin(
    payload: SettingsUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    for key, value in payload.settings.items():
        setting = db.query(WebsiteSetting).filter(WebsiteSetting.key == key).first()
        if setting:
            setting.value = str(value)
        else:
            db.add(WebsiteSetting(key=key, value=str(value)))
    db.commit()
    return {"message": "Settings updated successfully"}
