from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from datetime import datetime, timezone
from app.core.database import Base

class Notice(Base):
    __tablename__ = "school_notices"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String(50), default="General", nullable=False) # Academic, Admission, Event, Examination, General
    published_date = Column(String(30), nullable=False)
    expiry_date = Column(String(30), nullable=True)
    is_pinned = Column(Boolean, default=False)
    is_published = Column(Boolean, default=True)
    attachment_url = Column(String(255), nullable=True)
    attachment_name = Column(String(150), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
