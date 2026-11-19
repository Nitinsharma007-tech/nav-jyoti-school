# System Architecture Specification
## Nav Jyoti Sr. Sec. School Official Production Platform

### 1. High-Level Architecture

The platform adopts a decoupled, multi-tier clean architecture:

```
[ Visitor / Parent / Admin Browser ]
             │ (HTTPS)
             ▼
      [ Nginx Reverse Proxy ]
      ├─── /api/* ──────────────────────────► [ FastAPI ASGI (Gunicorn/Uvicorn) ]
      ├─── /uploads/* ──────────────────────► [ Static Media Storage (Secure) ]
      └─── /* (SPA HTML / JS / CSS) ────────► [ React + Vite Production Build ]
                                                              │
                                            [ SQLAlchemy ORM + Migrations ]
                                                              │
                                            [ PostgreSQL 15+ Database ]
```

---

### 2. Frontend Layer (React + Vite + TypeScript)

- **Routing**: `react-router-dom` v7 with `ScrollToTop` automation.
- **Design System**: Tailored institutional palette:
  - Deep Navy Blue (`#102A43`)
  - Royal Blue (`#245B9B`)
  - Warm Gold (`#D6AD60`)
  - Off-white (`#F8FAFC`)
  - Dark Slate (`#243447`)
- **Typography**: Playfair Display (Headings) and Inter (Body).
- **Core Modules**:
  - `components/common/`: TopBar, Navbar (sticky + mobile drawer), Footer, PageBanner, Lightbox, NoticeModal.
  - `components/home/`: HeroSlider, WelcomeSection, LeadershipSection (Director & Principal), WhyChooseUs, AcademicsPreview, FacilitiesPreview, AdmissionsBanner, LatestNews, UpcomingEvents, GalleryPreview, TestimonialsSection, QuickContactSection.
  - `pages/`: 17 dedicated pages including Director Message, Principal Message, Vision & Mission, Faculty, Academics, Facilities, Admission Procedure, Online Admission Enquiry, Notices, Events, Photo Gallery, Contact, Privacy Policy, Terms & Conditions, 404.
  - `pages/admin/`: Admin Login with JWT auth, Admin Dashboard (Overview, Admission Enquiries with status & CSV export, Contact Enquiries with CSV export, Notice authoring, Events scheduling, Gallery upload, Staff management, Website Settings).

---

### 3. Backend Layer (Python FastAPI + SQLAlchemy)

- **FastAPI**: Modern asynchronous REST API with automatic OpenAPI / Swagger documentation (`/api/docs`).
- **Security & Cryptography**:
  - Direct bcrypt hashing with salt rounds (12).
  - JWT token issuance (`HS256`) with configurable expiration (24h default).
  - Role-based authorization (`superadmin`, `admin`).
- **Database Engine**:
  - Managed PostgreSQL as primary production engine.
  - Zero-config SQLite fallback for local development and CI testing.
  - Full relational schema with Alembic migration version control.
- **Data Minimization & Privacy**:
  - Input validation via Pydantic v2 schemas.
  - SQL injection protection via SQLAlchemy parameterized ORM queries.
  - Strict upload validation limiting extensions and max file size (10MB).
  - Automatic unique reference tracking codes (`NJC-YYMMDD-XXXX` for Contact, `NJA-YYMMDD-XXXX` for Admissions).

---

### 4. Database Schema Specification

| Table | Purpose | Key Attributes |
|---|---|---|
| `users` | Administrator credentials | `id`, `username`, `email`, `hashed_password`, `role`, `is_active` |
| `contact_enquiries` | General & parent queries | `id`, `reference_id`, `name`, `email`, `phone`, `subject`, `message`, `status`, `internal_notes` |
| `admission_enquiries` | Online admission forms | `id`, `reference_id`, `parent_name`, `student_name`, `dob`, `class_applying_for`, `phone`, `email`, `status`, `internal_notes` |
| `school_notices` | Circulars & notices | `id`, `title`, `content`, `category`, `published_date`, `is_pinned`, `attachment_name` |
| `school_events` | Calendar activities | `id`, `title`, `description`, `date`, `time`, `location`, `category`, `image_url` |
| `gallery_images` | Verified campus photos | `id`, `title`, `category`, `image_url`, `caption`, `display_order` |
| `staff_members` | Faculty & mentors | `id`, `name`, `designation`, `department`, `qualification`, `photo_url`, `bio` |
| `website_settings` | Dynamic school info | `id`, `key`, `value`, `description`, `updated_at` |
| `audit_logs` | Security audit trail | `id`, `username`, `action`, `entity_type`, `entity_id`, `details`, `created_at` |
