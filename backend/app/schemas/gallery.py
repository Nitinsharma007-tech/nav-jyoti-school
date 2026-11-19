from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class GalleryBase(BaseModel):
    title: str
    category: str = "Campus"
    image_url: str
    caption: Optional[str] = None
    display_order: Optional[int] = 0
    is_published: Optional[bool] = True

class GalleryCreate(GalleryBase):
    pass

class GalleryUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    caption: Optional[str] = None
    display_order: Optional[int] = None
    is_published: Optional[bool] = None

class GalleryResponse(GalleryBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
