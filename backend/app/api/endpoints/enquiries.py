import io
import csv
import random
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rate_limit import check_rate_limit
from app.core.security import get_current_active_admin
from app.models.enquiry import ContactEnquiry, AdmissionEnquiry
from app.models.user import User
from app.schemas.enquiry import (
    ContactEnquiryCreate,
    ContactEnquiryUpdate,
    ContactEnquiryResponse,
    AdmissionEnquiryCreate,
    AdmissionEnquiryUpdate,
    AdmissionEnquiryResponse
)

router = APIRouter()

def generate_reference(prefix: str) -> str:
    now_str = datetime.now(timezone.utc).strftime("%y%m%d")
    rand_digits = f"{random.randint(1000, 9999)}"
    return f"{prefix}-{now_str}-{rand_digits}"

# ================= CONTACT ENQUIRIES =================

@router.post("/contact", response_model=ContactEnquiryResponse)
def submit_contact_enquiry(request: Request, enquiry_in: ContactEnquiryCreate, db: Session = Depends(get_db)):
    check_rate_limit(request, "contact_enquiry", max_requests=10, window_seconds=600)
    ref_id = generate_reference("NJC")
    enquiry = ContactEnquiry(
        reference_id=ref_id,
        name=enquiry_in.name.strip(),
        email=enquiry_in.email.strip().lower(),
        phone=enquiry_in.phone.strip(),
        subject=enquiry_in.subject.strip() if enquiry_in.subject else "General Enquiry",
        message=enquiry_in.message.strip(),
        status="Pending"
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry

@router.get("/contact", response_model=List[ContactEnquiryResponse])
def get_contact_enquiries(
    search: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    query = db.query(ContactEnquiry)
    if status:
        query = query.filter(ContactEnquiry.status == status)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (ContactEnquiry.name.ilike(search_filter)) |
            (ContactEnquiry.email.ilike(search_filter)) |
            (ContactEnquiry.reference_id.ilike(search_filter)) |
            (ContactEnquiry.phone.ilike(search_filter))
        )
    return query.order_by(ContactEnquiry.created_at.desc()).offset(skip).limit(limit).all()

@router.put("/contact/{id}", response_model=ContactEnquiryResponse)
def update_contact_enquiry(
    id: int,
    update_data: ContactEnquiryUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    enquiry = db.query(ContactEnquiry).filter(ContactEnquiry.id == id).first()
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    
    if update_data.status is not None:
        enquiry.status = update_data.status
    if update_data.internal_notes is not None:
        enquiry.internal_notes = update_data.internal_notes
    
    db.commit()
    db.refresh(enquiry)
    return enquiry

@router.delete("/contact/{id}")
def delete_contact_enquiry(
    id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    enquiry = db.query(ContactEnquiry).filter(ContactEnquiry.id == id).first()
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    db.delete(enquiry)
    db.commit()
    return {"message": "Enquiry deleted successfully"}

def _safe_csv(val: object) -> str:
    s = str(val or "")
    if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + s
    return s


@router.get("/contact/export")
def export_contact_enquiries_csv(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    enquiries = db.query(ContactEnquiry).order_by(ContactEnquiry.created_at.desc()).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Reference ID", "Name", "Email", "Phone", "Subject", "Message", "Status", "Date"])

    for item in enquiries:
        writer.writerow([
            _safe_csv(item.reference_id),
            _safe_csv(item.name),
            _safe_csv(item.email),
            _safe_csv(item.phone),
            _safe_csv(item.subject),
            _safe_csv(item.message),
            _safe_csv(item.status),
            item.created_at.strftime("%Y-%m-%d %H:%M") if item.created_at else ""
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=NavJyoti_Contact_Enquiries_{datetime.now().strftime('%Y%m%d')}.csv"}
    )

# ================= ADMISSION ENQUIRIES =================

@router.post("/admission", response_model=AdmissionEnquiryResponse)
def submit_admission_enquiry(request: Request, enquiry_in: AdmissionEnquiryCreate, db: Session = Depends(get_db)):
    check_rate_limit(request, "admission_enquiry", max_requests=10, window_seconds=600)
    ref_id = generate_reference("NJA")
    enquiry = AdmissionEnquiry(
        reference_id=ref_id,
        parent_name=enquiry_in.parent_name.strip(),
        student_name=enquiry_in.student_name.strip(),
        dob=enquiry_in.dob.strip(),
        class_applying_for=enquiry_in.class_applying_for.strip(),
        phone=enquiry_in.phone.strip(),
        email=enquiry_in.email.strip().lower(),
        previous_school=enquiry_in.previous_school.strip() if enquiry_in.previous_school else None,
        message=enquiry_in.message.strip() if enquiry_in.message else None,
        status="Pending"
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry

@router.get("/admission", response_model=List[AdmissionEnquiryResponse])
def get_admission_enquiries(
    search: Optional[str] = None,
    status: Optional[str] = None,
    grade: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    query = db.query(AdmissionEnquiry)
    if status:
        query = query.filter(AdmissionEnquiry.status == status)
    if grade:
        query = query.filter(AdmissionEnquiry.class_applying_for.ilike(f"%{grade}%"))
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (AdmissionEnquiry.student_name.ilike(search_filter)) |
            (AdmissionEnquiry.parent_name.ilike(search_filter)) |
            (AdmissionEnquiry.reference_id.ilike(search_filter)) |
            (AdmissionEnquiry.email.ilike(search_filter)) |
            (AdmissionEnquiry.phone.ilike(search_filter))
        )
    return query.order_by(AdmissionEnquiry.created_at.desc()).offset(skip).limit(limit).all()

@router.put("/admission/{id}", response_model=AdmissionEnquiryResponse)
def update_admission_enquiry(
    id: int,
    update_data: AdmissionEnquiryUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    enquiry = db.query(AdmissionEnquiry).filter(AdmissionEnquiry.id == id).first()
    if not enquiry:
        raise HTTPException(status_code=404, detail="Admission enquiry not found")
    
    if update_data.status is not None:
        enquiry.status = update_data.status
    if update_data.internal_notes is not None:
        enquiry.internal_notes = update_data.internal_notes
    
    db.commit()
    db.refresh(enquiry)
    return enquiry

@router.delete("/admission/{id}")
def delete_admission_enquiry(
    id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    enquiry = db.query(AdmissionEnquiry).filter(AdmissionEnquiry.id == id).first()
    if not enquiry:
        raise HTTPException(status_code=404, detail="Admission enquiry not found")
    db.delete(enquiry)
    db.commit()
    return {"message": "Admission application record deleted successfully"}

@router.get("/admission/export")
def export_admission_enquiries_csv(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    enquiries = db.query(AdmissionEnquiry).order_by(AdmissionEnquiry.created_at.desc()).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Reference ID", "Student Name", "Parent Name", "Class", "DOB", "Phone", "Email", "Previous School", "Status", "Date"])

    for item in enquiries:
        writer.writerow([
            item.reference_id,
            item.student_name,
            item.parent_name,
            item.class_applying_for,
            item.dob,
            item.phone,
            item.email,
            item.previous_school or "",
            item.status,
            item.created_at.strftime("%Y-%m-%d %H:%M") if item.created_at else ""
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=NavJyoti_Admission_Enquiries_{datetime.now().strftime('%Y%m%d')}.csv"}
    )
