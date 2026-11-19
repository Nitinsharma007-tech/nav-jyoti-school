import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.initial_data import init_db

client = TestClient(app)

def test_full_school_journey():
    # 0. Ensure database initialized
    init_db()

    # Flow 1: Visitor opens the homepage / public endpoints
    res_root = client.get("/")
    assert res_root.status_code == 200

    res_settings = client.get("/api/settings/public")
    assert res_settings.status_code == 200
    assert res_settings.json()["school_name"] == "Nav Jyoti Sr. Sec. School"

    # Flow 2: Visitor navigates to About Us / Notices
    res_notices = client.get("/api/notices/public")
    assert res_notices.status_code == 200

    # Flow 3: Visitor submits contact form
    contact_data = {
        "name": "E2E Test Visitor",
        "email": "visitor.e2e@example.com",
        "phone": "9876543210",
        "subject": "Campus Visit Query",
        "message": "We would like to visit the Samalkha campus this Friday."
    }
    res_submit = client.post("/api/enquiries/contact", json=contact_data)
    assert res_submit.status_code == 200
    contact_record = res_submit.json()
    assert contact_record["reference_id"].startswith("NJC-")
    contact_id = contact_record["id"]

    # Flow 4: Enquiry is saved and confirmed
    assert contact_record["name"] == "E2E Test Visitor"
    assert contact_record["status"] == "Pending"

    # Flow 5: Unauthorized users cannot access admin functionality
    res_unauth = client.get("/api/enquiries/contact")
    assert res_unauth.status_code in [401, 403]

    # Flow 6: Admin signs in with credentials
    res_login = client.post(
        "/api/auth/token",
        data={"username": "admin", "password": "admin123"}
    )
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {token}"}

    # Flow 7: Admin sees the enquiry
    res_admin_enquiries = client.get("/api/enquiries/contact", headers=admin_headers)
    assert res_admin_enquiries.status_code == 200
    enquiries_list = res_admin_enquiries.json()
    found = any(e["id"] == contact_id for e in enquiries_list)
    assert found is True

    # Flow 8: Admin changes enquiry status to 'Contacted' with internal notes
    res_update = client.put(
        f"/api/enquiries/contact/{contact_id}",
        json={"status": "Contacted", "internal_notes": "Called parent, scheduled visit for Friday 10 AM."},
        headers=admin_headers
    )
    assert res_update.status_code == 200
    assert res_update.json()["status"] == "Contacted"
    assert "Friday 10 AM" in res_update.json()["internal_notes"]

    # Flow 9: Admin creates a notice
    new_notice = {
        "title": "E2E Test Announcement: Science Fair 2026",
        "content": "All students are requested to prepare their science project models.",
        "category": "Academic",
        "published_date": "2026-11-20",
        "is_pinned": True,
        "is_published": True
    }
    res_create_notice = client.post("/api/notices/", json=new_notice, headers=admin_headers)
    assert res_create_notice.status_code == 200
    notice_id = res_create_notice.json()["id"]

    # Flow 10: Notice appears on the public website
    res_public_notices = client.get("/api/notices/public")
    assert res_public_notices.status_code == 200
    public_titles = [n["title"] for n in res_public_notices.json()]
    assert "E2E Test Announcement: Science Fair 2026" in public_titles

    # Flow 11: Admin uploads / registers a gallery image
    new_photo = {
        "title": "E2E Campus Tree Plantation Drive",
        "category": "Campus",
        "image_url": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09",
        "caption": "Students planting neem saplings on campus ground.",
        "is_published": True
    }
    res_create_photo = client.post("/api/gallery/", json=new_photo, headers=admin_headers)
    assert res_create_photo.status_code == 200

    # Flow 12: Image appears in the public gallery
    res_public_gallery = client.get("/api/gallery/public")
    assert res_public_gallery.status_code == 200
    gallery_titles = [g["title"] for g in res_public_gallery.json()]
    assert "E2E Campus Tree Plantation Drive" in gallery_titles
