from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_active_admin
from app.models.gallery import GalleryImage
from app.models.user import User
from app.schemas.gallery import GalleryCreate, GalleryUpdate, GalleryResponse

router = APIRouter()

@router.get("/public", response_model=List[GalleryResponse])
def get_public_gallery(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(GalleryImage).filter(GalleryImage.is_published == True)
    if category and category != "All":
        query = query.filter(GalleryImage.category == category)
    return query.order_by(GalleryImage.display_order.asc(), GalleryImage.created_at.desc()).all()

@router.get("/", response_model=List[GalleryResponse])
def get_all_gallery_admin(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    return db.query(GalleryImage).order_by(GalleryImage.created_at.desc()).all()

@router.post("/", response_model=GalleryResponse)
def create_gallery_item(
    item_in: GalleryCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    item = GalleryImage(**item_in.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{id}", response_model=GalleryResponse)
def update_gallery_item(
    id: int,
    item_in: GalleryUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    item = db.query(GalleryImage).filter(GalleryImage.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    
    update_data = item_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
    
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{id}")
def delete_gallery_item(
    id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    item = db.query(GalleryImage).filter(GalleryImage.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    db.delete(item)
    db.commit()
    return {"message": "Gallery item deleted successfully"}
