from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_active_admin
from app.models.notice import Notice
from app.models.user import User
from app.schemas.notice import NoticeCreate, NoticeUpdate, NoticeResponse

router = APIRouter()

@router.get("/public", response_model=List[NoticeResponse])
def get_public_notices(db: Session = Depends(get_db)):
    return db.query(Notice).filter(Notice.is_published == True).order_by(Notice.is_pinned.desc(), Notice.published_date.desc()).all()

@router.get("/", response_model=List[NoticeResponse])
def get_all_notices_admin(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    return db.query(Notice).order_by(Notice.created_at.desc()).all()

@router.post("/", response_model=NoticeResponse)
def create_notice(
    notice_in: NoticeCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    notice = Notice(**notice_in.model_dump())
    db.add(notice)
    db.commit()
    db.refresh(notice)
    return notice

@router.put("/{id}", response_model=NoticeResponse)
def update_notice(
    id: int,
    notice_in: NoticeUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    notice = db.query(Notice).filter(Notice.id == id).first()
    if not notice:
        raise HTTPException(status_code=404, detail="Notice not found")
    
    update_data = notice_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(notice, field, value)
    
    db.commit()
    db.refresh(notice)
    return notice

@router.delete("/{id}")
def delete_notice(
    id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    notice = db.query(Notice).filter(Notice.id == id).first()
    if not notice:
        raise HTTPException(status_code=404, detail="Notice not found")
    db.delete(notice)
    db.commit()
    return {"message": "Notice deleted successfully"}
