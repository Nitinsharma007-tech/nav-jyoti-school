from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone
from app.core.database import Base

class WebsiteSetting(Base):
    __tablename__ = "website_settings"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True, nullable=False)
    value = Column(Text, nullable=False)
    description = Column(String(255), nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class Testimonial(Base):
    __tablename__ = "testimonials"

    id = Column(Integer, primary_key=True, index=True)
    author_name = Column(String(100), nullable=False)
    relation = Column(String(100), nullable=False)
    quote = Column(Text, nullable=False)
    rating = Column(Integer, default=5)
    is_published = Column(Integer, default=1) # 1 = approved/published, 0 = hidden
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
