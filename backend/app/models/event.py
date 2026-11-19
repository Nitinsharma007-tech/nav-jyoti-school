from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from datetime import datetime, timezone
from app.core.database import Base

class SchoolEvent(Base):
    __tablename__ = "school_events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    date = Column(String(50), nullable=False)
    time = Column(String(50), nullable=True)
    location = Column(String(100), default="School Campus", nullable=False)
    category = Column(String(50), default="Celebration", nullable=False) # Sports, Cultural, Academic, Celebration
    image_url = Column(String(255), nullable=True)
    is_upcoming = Column(Boolean, default=True)
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
