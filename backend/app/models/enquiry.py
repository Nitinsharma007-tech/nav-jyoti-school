from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone
from app.core.database import Base

class ContactEnquiry(Base):
    __tablename__ = "contact_enquiries"

    id = Column(Integer, primary_key=True, index=True)
    reference_id = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    email = Column(String(100), nullable=False, index=True)
    phone = Column(String(20), nullable=False)
    subject = Column(String(150), nullable=True)
    message = Column(Text, nullable=False)
    status = Column(String(30), default="Pending", nullable=False) # Pending, Contacted, Resolved
    internal_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class AdmissionEnquiry(Base):
    __tablename__ = "admission_enquiries"

    id = Column(Integer, primary_key=True, index=True)
    reference_id = Column(String(50), unique=True, index=True, nullable=False)
    parent_name = Column(String(100), nullable=False)
    student_name = Column(String(100), nullable=False)
    dob = Column(String(30), nullable=False)
    class_applying_for = Column(String(50), nullable=False)
    phone = Column(String(20), nullable=False)
    email = Column(String(100), nullable=False, index=True)
    previous_school = Column(String(150), nullable=True)
    message = Column(Text, nullable=True)
    status = Column(String(30), default="Pending", nullable=False) # Pending, Under Review, Interview Scheduled, Approved, Waitlisted, Rejected
    internal_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
