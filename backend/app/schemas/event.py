from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class EventBase(BaseModel):
    title: str
    description: str
    date: str
    time: Optional[str] = None
    location: str = "School Campus"
    category: str = "Celebration"
    image_url: Optional[str] = None
    is_upcoming: Optional[bool] = True
    is_published: Optional[bool] = True

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    is_upcoming: Optional[bool] = None
    is_published: Optional[bool] = None

class EventResponse(EventBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
