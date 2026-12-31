# Nav Jyoti Sr. Sec. School — Official Production Website

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_0.115+-009688.svg?logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React_19_TypeScript-61DAFB.svg?logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS_3.4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_/_SQLite-336791.svg?logo=postgresql)](https://www.postgresql.org)
[![Alembic](https://img.shields.io/badge/Migrations-Alembic-E34F26.svg)](https://alembic.sqlalchemy.org)

An institutional, production-ready website and administrative management platform for **Nav Jyoti Sr. Sec. School**, Samalkha, Karnal, Haryana, India.

---

## 1. Institutional Profile

- **Official School Name**: Nav Jyoti Sr. Sec. School
- **Location**: Samalkha, Karnal District, Haryana - 132101, India
- **Director**: Mr. Pawan Kumar
- **Principal**: Mrs. Sulekha Sharma
- **Official School Email**: [navjyoti.samalkha@gmail.com](mailto:navjyoti.samalkha@gmail.com)
- **Design Language**: Deep Navy Blue (`#102A43`), Royal Blue (`#245B9B`), Warm Gold (`#D6AD60`), Off-white (`#F8FAFC`), Dark Slate (`#243447`)
- **Typography**: Playfair Display (Headings), Inter (Body)

---

## 2. Key Features

### Public Portal
- **Hero Slider**: Campus showcase with inspirational typography and admissions CTA.
- **Leadership Section**: Dedicated messages from Director Mr. Pawan Kumar and Principal Mrs. Sulekha Sharma.
- **Educational Wings**: Primary (I–V), Middle (VI–VIII), Secondary (IX–X), and Senior Secondary (XI–XII) streams.
- **Campus Facilities**: Well-ventilated classrooms, science practical laboratories, library, digital computer education, sports ground, transport fleet, and safety protocols.
- **Working Forms**:
  - **Online Admission Enquiry Form**: Captures student data, grade, parent contact, previous school, and generates unique tracking codes (e.g. `NJA-261118-XXXX`).
  - **Interactive Contact Form**: Direct visitor enquiries with instant reference IDs (e.g. `NJC-261118-XXXX`).
- **Dynamic Notices & Circulars**: Category badges (Academic, Admission, Event, Examination, General), pinned notices, PDF downloads.
- **Interactive Photo Gallery**: Category filtering (Campus, Academics, Sports, Cultural) and full-screen keyboard-accessible Lightbox.
- **17 Dedicated Inner Pages**: About School, Leadership Messages, Vision & Mission, Faculty, Academics, Facilities, Admission Procedure, Notices, Events, Gallery, Contact, Privacy Policy, Terms, and custom 404 page.

### Administrative Command Center (`/admin`)
- **Protected Access**: Role-based authentication via JWT Bearer tokens and bcrypt password hashing.
- **Admission Enquiries Management**: Search, filter by review status, inspect applicant records, update statuses (`Pending`, `Under Review`, `Interview Scheduled`, `Approved`, `Waitlisted`), add internal notes, and export directly to CSV.
- **Contact Messages Management**: Search, review messages, update status, and export to CSV.
- **Notice Authoring**: Create, edit, publish, schedule, or delete official circulars with PDF attachments.
- **Events Scheduling**: Post upcoming competitions, exhibitions, and annual days.
- **Gallery Media Manager**: Upload campus photographs with category tags and captions.
- **Staff Management**: Maintain certified faculty profiles, qualifications, and department allotments.
- **Website Settings**: Modify official school metadata, contact coordinates, and academic session in real time.

---

## 3. Technology Stack

- **Frontend**:
  - React 19 + TypeScript + Vite
  - Tailwind CSS + Lucide Icons + Framer Motion
  - Client-side routing with `react-router-dom` and automatic `ScrollToTop`
- **Backend**:
  - Python 3.14 + FastAPI + Pydantic v2
  - SQLAlchemy 2.0 ORM + Alembic database migrations
  - PostgreSQL (Production) / SQLite (Zero-config local development)
  - Pure `bcrypt` 5.x password hashing + `python-jose` JWT tokens

---

## 4. Local Quick Start Guide

### A. Backend Setup

```bash
# 1. Navigate to backend directory
cd backend

# 2. Activate virtual environment (Windows PowerShell)
.\.venv\Scripts\Activate.ps1  

# (On Linux / macOS: source .venv/bin/activate)

# 3. Run database migrations and initial seeder
$env:PYTHONPATH="backend"
alembic upgrade head
python app/initial_data.py

# 4. Start FastAPI server
cd backend


uvicorn app.main:app --reload --port 8000
```

- API Base: `http://127.0.0.1:8000`
- Interactive Swagger UI: `http://127.0.0.1:8000/api/docs`
- Default Administrator: `admin` / `admin123`

### B. Frontend Setup

```bash
# 1. Open a new terminal in the frontend directory
cd frontend

# 2. Install dependencies (if not already done)
npm install

# 3. Start development server
npm run dev
```

- Frontend Application: `http://localhost:5173`
- Admin Portal: `http://localhost:5173/admin/login`

---

## 5. Automated Test Suite

Run the full backend and end-to-end integration test suite:

```bash
# In the repository root:
$env:PYTHONPATH="backend"
backend\.venv\Scripts\pytest.exe backend\tests -v
```

All 9 test cases verify:
1. Public health check and school metadata endpoints
2. Active notices, events, and gallery retrieval
3. Contact enquiry submission with database storage and reference ID generation
4. Admission application submission with validation
5. OAuth2 JWT authentication
6. Complete 12-step visitor-to-admin lifecycle journey

---

## 6. Production Deployment

Refer to [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for complete instructions covering:
- Domain setup & DNS records
- PostgreSQL managed cluster configuration
- Systemd service daemon
- Nginx reverse proxy with SSL (Let's Encrypt / Certbot)
- Automated daily database backup scripts (`pg_dump` with 30-day retention)
- Disaster recovery procedures

(.venv) PS C:\Users\nitin\OneDrive\Desktop\Nav Jyoti> cd "c:\Users\nitin\OneDrive\Desktop\Nav Jyoti\whatsapp-bridge"
(.venv) PS C:\Users\nitin\OneDrive\Desktop\Nav Jyoti\whatsapp-bridge> npm start

Option 1 — Unlink from Your Phone (Easiest)
On the currently linked phone, open WhatsApp → Linked Devices.
Tap the linked session and choose Log out.
Restart the bridge (Ctrl+C, then npm start in whatsapp-bridge/). A fresh QR code will appear—scan it with the new WhatsApp account.