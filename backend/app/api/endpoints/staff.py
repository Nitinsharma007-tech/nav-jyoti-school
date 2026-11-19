from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security import get_current_active_admin
from app.models.staff import StaffMember
from app.models.user import User
from app.schemas.staff import StaffCreate, StaffUpdate, StaffResponse

router = APIRouter()

@router.get("/public", response_model=List[StaffResponse])
def get_public_staff(db: Session = Depends(get_db)):
    return db.query(StaffMember).filter(StaffMember.is_published == True).order_by(StaffMember.display_order.asc()).all()

@router.get("/", response_model=List[StaffResponse])
def get_all_staff_admin(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    return db.query(StaffMember).order_by(StaffMember.created_at.desc()).all()

@router.post("/", response_model=StaffResponse)
def create_staff(
    staff_in: StaffCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    staff = StaffMember(**staff_in.model_dump())
    db.add(staff)
    db.commit()
    db.refresh(staff)
    return staff

@router.put("/{id}", response_model=StaffResponse)
def update_staff(
    id: int,
    staff_in: StaffUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    staff = db.query(StaffMember).filter(StaffMember.id == id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff member not found")
    
    update_data = staff_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(staff, field, value)
    
    db.commit()
    db.refresh(staff)
    return staff

@router.delete("/{id}")
def delete_staff(
    id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    staff = db.query(StaffMember).filter(StaffMember.id == id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff member not found")
    db.delete(staff)
    db.commit()
    return {"message": "Staff member deleted successfully"}
