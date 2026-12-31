from fastapi import APIRouter
from app.api.endpoints import auth, enquiries, notices, events, gallery, staff, settings, upload, students

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(enquiries.router, prefix="/enquiries", tags=["Enquiries & Admissions"])
api_router.include_router(notices.router, prefix="/notices", tags=["Notices & Circulars"])
api_router.include_router(events.router, prefix="/events", tags=["Events & Activities"])
api_router.include_router(gallery.router, prefix="/gallery", tags=["Campus Gallery"])
api_router.include_router(staff.router, prefix="/staff", tags=["Staff Management"])
api_router.include_router(settings.router, prefix="/settings", tags=["Website Settings"])
api_router.include_router(upload.router, prefix="/upload", tags=["File & Media Uploads"])
api_router.include_router(students.router, prefix="/students", tags=["Student & Fee Management"])
