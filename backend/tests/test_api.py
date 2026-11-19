import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Nav Jyoti Sr. Sec. School" in data["institution"]

def test_public_settings():
    response = client.get("/api/settings/public")
    assert response.status_code == 200
    data = response.json()
    assert data["school_name"] == "Nav Jyoti Sr. Sec. School"
    assert "Samalkha" in data["location"]
    assert data["email"] == "navjyoti.samalkha@gmail.com"
    assert data["director_name"] == "Mr. Pawan Kumar"
    assert data["principal_name"] == "Mrs. Sulekha Sharma"

def test_public_notices():
    response = client.get("/api/notices/public")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1

def test_public_events():
    response = client.get("/api/events/public")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1

def test_public_gallery():
    response = client.get("/api/gallery/public")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1

def test_submit_contact_enquiry():
    payload = {
        "name": "Test Parent",
        "email": "parent.test@example.com",
        "phone": "9812345678",
        "subject": "Admission Query",
        "message": "Testing contact enquiry submission from automated test suite."
    }
    response = client.post("/api/enquiries/contact", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Parent"
    assert data["reference_id"].startswith("NJC-")
    assert data["status"] == "Pending"

def test_submit_admission_enquiry():
    payload = {
        "parent_name": "Ramesh Kumar",
        "student_name": "Vikram Kumar",
        "dob": "2013-04-12",
        "class_applying_for": "Grade VIII",
        "phone": "9876543210",
        "email": "ramesh@example.com",
        "previous_school": "Primary School Samalkha",
        "message": "Enquiring about admission process and transport."
    }
    response = client.post("/api/enquiries/admission", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["student_name"] == "Vikram Kumar"
    assert data["reference_id"].startswith("NJA-")
    assert data["status"] == "Pending"

def test_admin_authentication():
    response = client.post(
        "/api/auth/token",
        data={"username": "admin", "password": "admin123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    token = data["access_token"]

    # Test protected endpoint
    auth_headers = {"Authorization": f"Bearer {token}"}
    admin_enquiries = client.get("/api/enquiries/contact", headers=auth_headers)
    assert admin_enquiries.status_code == 200
    assert isinstance(admin_enquiries.json(), list)
