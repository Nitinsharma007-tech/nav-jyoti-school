from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class NoticeBase(BaseModel):
    title: str
    content: str
    category: str = "General"
    published_date: str
    expiry_date: Optional[str] = None
    is_pinned: Optional[bool] = False
    is_published: Optional[bool] = True
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None

class NoticeCreate(NoticeBase):
    pass

class NoticeUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    published_date: Optional[str] = None
    expiry_date: Optional[str] = None
    is_pinned: Optional[bool] = None
    is_published: Optional[bool] = None
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None

class NoticeResponse(NoticeBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
