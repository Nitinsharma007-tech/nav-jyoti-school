from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class ContactEnquiryCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    subject: Optional[str] = None
    message: str

class ContactEnquiryUpdate(BaseModel):
    status: Optional[str] = None
    internal_notes: Optional[str] = None

class ContactEnquiryResponse(BaseModel):
    id: int
    reference_id: str
    name: str
    email: str
    phone: str
    subject: Optional[str] = None
    message: str
    status: str
    internal_notes: Optional[str] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class AdmissionEnquiryCreate(BaseModel):
    parent_name: str
    student_name: str
    dob: str
    class_applying_for: str
    phone: str
    email: EmailStr
    previous_school: Optional[str] = None
    message: Optional[str] = None

class AdmissionEnquiryUpdate(BaseModel):
    status: Optional[str] = None
    internal_notes: Optional[str] = None

class AdmissionEnquiryResponse(BaseModel):
    id: int
    reference_id: str
    parent_name: str
    student_name: str
    dob: str
    class_applying_for: str
    phone: str
    email: str
    previous_school: Optional[str] = None
    message: Optional[str] = None
    status: str
    internal_notes: Optional[str] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
