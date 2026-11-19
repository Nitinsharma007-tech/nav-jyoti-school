from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_active_admin
from app.models.event import SchoolEvent
from app.models.user import User
from app.schemas.event import EventCreate, EventUpdate, EventResponse

router = APIRouter()

@router.get("/public", response_model=List[EventResponse])
def get_public_events(db: Session = Depends(get_db)):
    return db.query(SchoolEvent).filter(SchoolEvent.is_published == True).order_by(SchoolEvent.date.desc()).all()

@router.get("/", response_model=List[EventResponse])
def get_all_events_admin(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    return db.query(SchoolEvent).order_by(SchoolEvent.created_at.desc()).all()

@router.post("/", response_model=EventResponse)
def create_event(
    event_in: EventCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    event = SchoolEvent(**event_in.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

@router.put("/{id}", response_model=EventResponse)
def update_event(
    id: int,
    event_in: EventUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    event = db.query(SchoolEvent).filter(SchoolEvent.id == id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    update_data = event_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)
    
    db.commit()
    db.refresh(event)
    return event

@router.delete("/{id}")
def delete_event(
    id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    event = db.query(SchoolEvent).filter(SchoolEvent.id == id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
    return {"message": "Event deleted successfully"}
