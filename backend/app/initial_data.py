import os
from sqlalchemy import inspect, text
import app.models # Ensures all models are registered in Base.metadata
from app.core.database import engine, Base, SessionLocal
from app.core.config import settings
from app.core.security import get_password_hash
from app.models.user import User
from app.models.notice import Notice
from app.models.event import SchoolEvent
from app.models.gallery import GalleryImage
from app.models.settings import WebsiteSetting

def _ensure_student_fee_columns():
    """Safely add new fee-structure columns to existing students table if missing."""
    inspector = inspect(engine)
    if "students" not in inspector.get_table_names():
        return
    existing_cols = {c["name"] for c in inspector.get_columns("students")}
    new_cols = {
        "tuition_fee": "FLOAT NOT NULL DEFAULT 0.0",
        "transport_fee": "FLOAT NOT NULL DEFAULT 0.0",
        "dress_fee": "FLOAT NOT NULL DEFAULT 0.0",
        "admission_fee": "FLOAT NOT NULL DEFAULT 0.0",
        "additional_charges": "FLOAT NOT NULL DEFAULT 0.0",
        "additional_charges_note": "VARCHAR(200)",
        "previous_year_debt": "FLOAT NOT NULL DEFAULT 0.0",
        "concession": "FLOAT NOT NULL DEFAULT 0.0",
        "concession_note": "VARCHAR(200)",
        "opening_paid": "FLOAT NOT NULL DEFAULT 0.0",
        "fee_status": "VARCHAR(30) NOT NULL DEFAULT 'Pending'",
        "aadhaar_no": "VARCHAR(30)",
        "father_phone": "VARCHAR(30)",
        "mother_phone": "VARCHAR(30)",
        "blood_group": "VARCHAR(15)",
        "category": "VARCHAR(40)",
        "previous_school": "VARCHAR(200)",
        "stream": "VARCHAR(80) NOT NULL DEFAULT ''",
        "documents_json": "TEXT DEFAULT '[]'",
        "uses_transport": "BOOLEAN NOT NULL DEFAULT FALSE",
        "village_name": "VARCHAR(120)",
        "is_new_admission": "BOOLEAN NOT NULL DEFAULT FALSE",
        "family_group_id": "VARCHAR(60)",
    }
    with engine.begin() as conn:
        for col_name, col_def in new_cols.items():
            if col_name not in existing_cols:
                conn.execute(text(f"ALTER TABLE students ADD COLUMN {col_name} {col_def}"))


def init_db():
    print("Creating all database tables in Base.metadata...")
    Base.metadata.create_all(bind=engine)
    _ensure_student_fee_columns()

    db = SessionLocal()
    try:
        # Check Superadmin user
        admin = db.query(User).filter(User.username == settings.ADMIN_USERNAME).first()
        if not admin:
            print(f"Seeding initial superadmin user ({settings.ADMIN_USERNAME})...")
            admin_user = User(
                username=settings.ADMIN_USERNAME,
                email=settings.ADMIN_EMAIL,
                full_name=settings.ADMIN_FULL_NAME,
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
                role="superadmin",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("Superadmin user created.")
        elif settings.ENVIRONMENT.lower() == "production":
            from app.core.security import verify_password
            if not verify_password(settings.ADMIN_PASSWORD, admin.hashed_password):
                print(f"Syncing superadmin password for ({settings.ADMIN_USERNAME}) in production...")
                admin.hashed_password = get_password_hash(settings.ADMIN_PASSWORD)
                db.commit()

        # Seed initial website settings
        initial_settings = {
            "school_name": "Nav Jyoti Sr. Sec. School",
            "tagline": "Imagine, Participate, Create",
            "location": "Samalkha, Karnal, Haryana, India",
            "address": "Nav Jyoti Sr. Sec. School Campus, Samalkha, District Karnal, Haryana - 132101, India",
            "email": "navjyoti.samalkha@gmail.com",
            "phone": "+91 (Contact Available on Request)",
            "office_hours": "Monday to Saturday: 8:00 AM – 2:30 PM (Sunday Closed)",
            "admission_open": "true",
            "academic_year": "2026 - 2027",
            "director_name": "Mr. Pawan Kumar",
            "principal_name": "Mrs. Sulekha Sharma"
        }

        for key, val in initial_settings.items():
            existing = db.query(WebsiteSetting).filter(WebsiteSetting.key == key).first()
            if not existing:
                db.add(WebsiteSetting(key=key, value=val))
        db.commit()

        # Only seed default notices, events, and gallery on the very first run.
        # Once initial_seed_completed is recorded, deletions made in the Admin Portal stay permanent.
        seed_flag = db.query(WebsiteSetting).filter(WebsiteSetting.key == "initial_seed_completed").first()

        # Seed initial notices
        if not seed_flag and db.query(Notice).count() == 0:
            print("Seeding default official notices...")
            sample_notices = [
                Notice(
                    title="Admissions Open for Academic Session 2026-2027",
                    content="Registrations and admission enquiries are currently accepted for the upcoming academic session. Parents may fill out the online admission enquiry form or visit the school administrative office during office hours.",
                    category="Admission",
                    published_date="2026-11-15",
                    is_pinned=True,
                    attachment_name="Admission_Guidelines_2026.pdf"
                ),
                Notice(
                    title="Parent-Teacher Interaction Meeting Schedule",
                    content="The upcoming Parent-Teacher Meeting will be conducted on the last Saturday of this month between 9:00 AM and 1:00 PM. Parents are encouraged to discuss student academic progress and attendance.",
                    category="Academic",
                    published_date="2026-11-10",
                    is_pinned=True
                ),
                Notice(
                    title="Annual Sports and Athletics Meet Notice",
                    content="Preparations and selections for the upcoming inter-house sports events will commence next week. Interested students should register with their physical education instructors.",
                    category="Event",
                    published_date="2026-11-05"
                ),
                Notice(
                    title="Winter School Timings Implementation",
                    content="Please note that winter administrative and instructional timings will take effect starting next Monday. School gates open at 8:15 AM and disperse at 2:15 PM.",
                    category="General",
                    published_date="2026-10-28"
                )
            ]
            for n in sample_notices:
                db.add(n)
            db.commit()

        # Seed initial events
        if not seed_flag and db.query(SchoolEvent).count() == 0:
            print("Seeding initial events...")
            sample_events = [
                SchoolEvent(
                    title="Annual Cultural Day & Prize Distribution",
                    description="An evening celebrating student talents in music, drama, folk dances, and academic merit awards.",
                    date="December 18, 2026",
                    time="10:00 AM - 2:00 PM",
                    location="School Main Auditorium",
                    category="Cultural",
                    image_url="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
                    is_upcoming=True
                ),
                SchoolEvent(
                    title="Science & Technology Model Exhibition",
                    description="Students display working models, experiments, and creative scientific concepts across physics, chemistry, and biology.",
                    date="December 05, 2026",
                    time="9:30 AM - 1:30 PM",
                    location="Science Laboratories & Exhibition Hall",
                    category="Academic",
                    image_url="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80",
                    is_upcoming=True
                )
            ]
            for e in sample_events:
                db.add(e)
            db.commit()

        # Seed gallery items
        if not seed_flag and db.query(GalleryImage).count() == 0:
            print("Seeding default gallery photographs...")
            sample_gallery = [
                GalleryImage(
                    title="School Campus & Academic Building",
                    category="Campus",
                    image_url="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
                    caption="The front academic building and green campus surrounding.",
                    display_order=1
                ),
                GalleryImage(
                    title="Modern Science Laboratories",
                    category="Academics",
                    image_url="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
                    caption="Equipped science practical lab for observational learning.",
                    display_order=2
                ),
                GalleryImage(
                    title="School Library & Reading Zone",
                    category="Campus",
                    image_url="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
                    caption="A quiet space stocked with reference books, periodicals, and literature.",
                    display_order=3
                )
            ]
            for g in sample_gallery:
                db.add(g)
            db.commit()

        if not seed_flag:
            db.add(WebsiteSetting(key="initial_seed_completed", value="true"))
            db.commit()

        # One-time normalization of imported class names into clean (Nursery, L.K.G, U.K.G, 1st..12th) + Section + Stream
        norm_flag = db.query(WebsiteSetting).filter(WebsiteSetting.key == "class_normalization_v1").first()
        if not norm_flag:
            from app.api.endpoints.students import parse_class_section_stream
            from app.models.student import Student as StuModel
            changed_students = 0
            for st in db.query(StuModel).all():
                new_cls, new_sec, new_stm = parse_class_section_stream(st.class_name, "", st.stream or "")
                if new_cls:
                    st.class_name = new_cls
                    st.section = new_sec
                    st.stream = new_stm
                    changed_students += 1
            db.add(WebsiteSetting(key="class_normalization_v1", value="true"))
            db.commit()
            if changed_students:
                print(f"Normalized {changed_students} student class/section/stream records.")

        # Ensure organized local upload folders exist (fast local check; Google Drive syncs on create/upload/promote)
        from app.core.storage import ensure_base_upload_folders, ensure_student_folder
        from app.models.student import Student
        ensure_base_upload_folders(sync_gdrive=False)
        for st in db.query(Student).all():
            ensure_student_folder(st.class_name, st.full_name, st.admission_no, sync_gdrive=False)

        print("Database initialization and initial seeding complete!")
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
