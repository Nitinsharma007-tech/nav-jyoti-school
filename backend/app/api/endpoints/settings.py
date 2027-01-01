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

@router.get("/public")
def get_public_settings(db: Session = Depends(get_db)):
    settings_db = {s.key: s.value for s in db.query(WebsiteSetting).all()}
    
    defaults = {
        "school_name": settings.SCHOOL_NAME,
        "tagline": "Imagine, Participate, Create",
        "location": settings.SCHOOL_LOCATION,
        "address": "Nav Jyoti Sr. Sec. School Campus, Samalkha, District Karnal, Haryana - 132101, India",
        "email": settings.SCHOOL_EMAIL,
        "phone": "+91 (Contact Available on Request)",
        "office_hours": "Monday to Saturday: 8:00 AM – 2:30 PM (Sunday Closed)",
        "google_map_embed_url": "https://maps.google.com/maps?q=Nav+Jyoti+Public+School+Samalkha,+JW7H%2B75W,+Birachpur,+Haryana+132037&t=&z=16&ie=UTF8&iwloc=&output=embed",
        "admission_open": settings_db.get("admission_open", "true").lower() == "true",
        "academic_year": "2026 - 2027",
        "director_name": settings.DIRECTOR_NAME,
        "director_image": "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
        "director_quote": "True education is the harmonious development of the physical, mental, and moral faculties of a student.",
        "director_message": "At Nav Jyoti Sr. Sec. School, our persistent endeavor is to provide an enriching and disciplined atmosphere where every learner is encouraged to pursue excellence.",
        "principal_name": settings.PRINCIPAL_NAME,
        "principal_image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
        "principal_quote": "Every child possesses unique strengths. Our duty as educators is to discover, nurture, and elevate those gifts.",
        "principal_message": "Welcome to Nav Jyoti Sr. Sec. School. Education here is designed to be joyful, challenging, and deeply transformative.",
        "hero_headline": "Inspiring Academic Distinction & Moral Integrity",
        "hero_subheading": "Empowering students in Samalkha with modern learning methodologies, strong moral foundations, and supportive faculty mentorship.",
    }
    PUBLIC_ALLOWED_KEYS = {
        "school_name", "tagline", "location", "address", "email", "phone",
        "office_hours", "google_map_embed_url", "admission_open", "academic_year",
        "director_name", "director_image", "director_quote", "director_message",
        "principal_name", "principal_image", "principal_quote", "principal_message",
        "hero_headline", "hero_subheading",
    }
    filtered_db = {k: v for k, v in settings_db.items() if k in PUBLIC_ALLOWED_KEYS}
    merged = {**defaults, **filtered_db}
    merged["admission_open"] = str(merged.get("admission_open", "true")).lower() == "true"
    return merged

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
