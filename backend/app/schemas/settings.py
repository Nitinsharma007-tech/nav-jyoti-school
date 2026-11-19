from pydantic import BaseModel
from typing import Optional, Dict, Any

class SettingItem(BaseModel):
    key: str
    value: str
    description: Optional[str] = None

class SettingsUpdate(BaseModel):
    settings: Dict[str, str]

class PublicSettingsResponse(BaseModel):
    school_name: str
    tagline: str
    location: str
    address: str
    email: str
    phone: str
    office_hours: str
    google_map_embed_url: Optional[str] = None
    admission_open: bool = True
    academic_year: str = "2026 - 2027"
    director_name: str
    principal_name: str
