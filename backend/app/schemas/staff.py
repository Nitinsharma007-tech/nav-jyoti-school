from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class StaffBase(BaseModel):
    name: str
    designation: str
    department: str
    qualification: str
    experience: Optional[str] = None
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    display_order: Optional[int] = 0
    is_published: Optional[bool] = True

class StaffCreate(StaffBase):
    pass

class StaffUpdate(BaseModel):
    name: Optional[str] = None
    designation: Optional[str] = None
    department: Optional[str] = None
    qualification: Optional[str] = None
    experience: Optional[str] = None
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    display_order: Optional[int] = None
    is_published: Optional[bool] = None

class StaffResponse(StaffBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
