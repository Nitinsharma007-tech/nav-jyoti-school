import csv
import io
import json
import os
import platform
import re
import subprocess
import uuid
import zipfile
import zlib
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import List, Optional, Dict, Any

import httpx
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, BackgroundTasks
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, object_session, selectinload, joinedload
from sqlalchemy import func

from app.core.database import get_db
from app.core.config import settings
from app.core.storage import ensure_student_folder, move_student_folder_and_urls, delete_student_folder
from app.core.gsheets_sync import sync_fee_sheet
from app.core.security import get_current_active_admin, sign_media_url
from app.models.student import Student, FeePayment, ClassFeeStructure, TransportVillage
from app.models.user import User
from app.schemas.student import (
    StudentCreate,
    StudentUpdate,
    StudentResponse,
    FeePaymentCreate,
    FeePaymentResponse,
    ImportStudentsResponse,
    FeeStructureUpdate,
    ClassFeeBulkUpdate,
    TransportVillageCreate,
    BulkPromoteRequest,
    BulkDeleteRequest,
    SiblingLinkRequest,
    PendingNoticeSendRequest,
)

router = APIRouter()


def _student_totals(st: Student) -> tuple[float, float, float]:
    receipts_paid = sum((p.amount_paid or 0.0) for p in (st.fee_payments or []))
    opening_paid = float(st.opening_paid or 0.0)
    total_paid = opening_paid + receipts_paid
    annual_fee = float(st.annual_fee or 0.0)
    balance_due = max(0.0, annual_fee - total_paid)
    return annual_fee, total_paid, balance_due


def _serialize_student(
    student: Student,
    siblings_by_group: Optional[Dict[str, List[Student]]] = None,
) -> Dict[str, Any]:
    annual_fee, total_paid, balance_due = _student_totals(student)
    opening_paid = float(student.opening_paid or 0.0)

    siblings_list: List[Dict[str, Any]] = []
    family_total_fee = annual_fee
    family_total_paid = total_paid
    if student.family_group_id:
        if siblings_by_group is not None:
            sibs = [sb for sb in siblings_by_group.get(student.family_group_id, []) if sb.id != student.id]
        else:
            sess = object_session(student)
            sibs = (
                sess.query(Student)
                .options(selectinload(Student.fee_payments))
                .filter(Student.family_group_id == student.family_group_id, Student.id != student.id)
                .order_by(Student.class_name.asc(), Student.roll_no.asc())
                .all()
            ) if sess is not None else []
        for sb in sibs:
                s_fee, s_paid, s_bal = _student_totals(sb)
                family_total_fee += s_fee
                family_total_paid += s_paid
                siblings_list.append({
                    "id": sb.id,
                    "admission_no": sb.admission_no,
                    "roll_no": sb.roll_no,
                    "full_name": sb.full_name,
                    "class_name": sb.class_name,
                    "section": sb.section,
                    "tuition_fee": float(sb.tuition_fee or 0.0),
                    "transport_fee": float(sb.transport_fee or 0.0),
                    "dress_fee": float(sb.dress_fee or 0.0),
                    "admission_fee": float(sb.admission_fee or 0.0),
                    "additional_charges": float(sb.additional_charges or 0.0),
                    "previous_year_debt": float(sb.previous_year_debt or 0.0),
                    "concession": float(sb.concession or 0.0),
                    "annual_fee": s_fee,
                    "total_paid": s_paid,
                    "balance_due": s_bal,
                })

    family_balance_due = max(0.0, family_total_fee - family_total_paid)
    return {
        "id": student.id,
        "admission_no": student.admission_no,
        "roll_no": student.roll_no,
        "full_name": student.full_name,
        "class_name": student.class_name,
        "section": student.section,
        "stream": student.stream or "",
        "father_name": student.father_name or "",
        "mother_name": student.mother_name or "",
        "phone": student.phone or "",
        "email": student.email or "",
        "address": student.address or "",
        "dob": student.dob or "",
        "gender": student.gender or "",
        "aadhaar_no": student.aadhaar_no or "",
        "father_phone": student.father_phone or "",
        "mother_phone": student.mother_phone or "",
        "blood_group": student.blood_group or "",
        "category": student.category or "",
        "previous_school": student.previous_school or "",
        "documents": [
            {**d, "url": sign_media_url(d["url"])} if isinstance(d, dict) and isinstance(d.get("url"), str) else d
            for d in (json.loads(student.documents_json or "[]") if student.documents_json else [])
        ],
        "photo_url": sign_media_url(student.photo_url or ""),
        "annual_fee": annual_fee,
        "tuition_fee": float(student.tuition_fee or 0.0),
        "transport_fee": float(student.transport_fee or 0.0),
        "dress_fee": float(student.dress_fee or 0.0),
        "admission_fee": float(student.admission_fee or 0.0),
        "additional_charges": float(student.additional_charges or 0.0),
        "additional_charges_note": student.additional_charges_note or "",
        "previous_year_debt": float(student.previous_year_debt or 0.0),
        "concession": float(student.concession or 0.0),
        "concession_note": student.concession_note or "",
        "opening_paid": opening_paid,
        "fee_status": student.fee_status or "Pending",
        "uses_transport": bool(student.uses_transport),
        "village_name": student.village_name or "",
        "is_new_admission": bool(student.is_new_admission),
        "family_group_id": student.family_group_id or "",
        "status": student.status,
        "total_paid": total_paid,
        "balance_due": balance_due,
        "family_total_fee": family_total_fee,
        "family_total_paid": family_total_paid,
        "family_balance_due": family_balance_due,
        "siblings": siblings_list,
        "fee_payments": [
            {
                "id": p.id,
                "receipt_no": p.receipt_no,
                "student_id": p.student_id,
                "amount_paid": p.amount_paid,
                "payment_mode": p.payment_mode,
                "fee_period": p.fee_period,
                "payment_date": p.payment_date,
                "remarks": p.remarks or "",
                "collected_by": p.collected_by or "",
            }
            for p in (student.fee_payments or [])
        ],
    }


def _col_letters_to_index(ref: str) -> int:
    letters = "".join(ch for ch in ref if ch.isalpha()).upper()
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch) - ord("A") + 1)
    return max(0, idx - 1)


def _parse_xlsx_rows(raw_bytes: bytes) -> List[List[str]]:
    """Lightweight, zero-dependency .xlsx OOXML reader using zipfile + ElementTree."""
    rows: List[List[str]] = []
    with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
        shared_strings: List[str] = []
        if "xl/sharedStrings.xml" in zf.namelist():
            ss_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in ss_root.iter():
                if si.tag.endswith("}si") or si.tag == "si":
                    text_parts = [
                        t.text or ""
                        for t in si.iter()
                        if t.tag.endswith("}t") or t.tag == "t"
                    ]
                    shared_strings.append("".join(text_parts))

        sheet_names = sorted(
            [n for n in zf.namelist() if re.match(r"xl/worksheets/sheet\d+\.xml$", n)]
        )
        if not sheet_names:
            raise ValueError("No worksheet found inside Excel file.")

        sheet_root = ET.fromstring(zf.read(sheet_names[0]))
        for row_el in sheet_root.iter():
            if not (row_el.tag.endswith("}row") or row_el.tag == "row"):
                continue
            row_map: Dict[int, str] = {}
            max_idx = -1
            for cell in row_el:
                if not (cell.tag.endswith("}c") or cell.tag == "c"):
                    continue
                ref = cell.attrib.get("r", "")
                col_idx = _col_letters_to_index(ref) if ref else (max_idx + 1)
                max_idx = max(max_idx, col_idx)
                cell_type = cell.attrib.get("t", "")

                val_str = ""
                if cell_type == "inlineStr":
                    val_str = "".join(
                        t.text or ""
                        for t in cell.iter()
                        if t.tag.endswith("}t") or t.tag == "t"
                    )
                else:
                    v_el = next(
                        (ch for ch in cell if ch.tag.endswith("}v") or ch.tag == "v"),
                        None,
                    )
                    if v_el is not None and v_el.text is not None:
                        if cell_type == "s":
                            idx = int(float(v_el.text))
                            val_str = shared_strings[idx] if idx < len(shared_strings) else ""
                        else:
                            val_str = v_el.text
                            if val_str.endswith(".0"):
                                val_str = val_str[:-2]
                row_map[col_idx] = val_str.strip()

            if max_idx >= 0:
                row_list = [row_map.get(i, "") for i in range(max_idx + 1)]
                if any(cell != "" for cell in row_list):
                    rows.append(row_list)
    return rows


def _normalize_header(h: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", h.strip().lower()).strip("_")


HEADER_ALIASES = {
    "admission_no": {"admission_no", "adm_no", "admission_number", "adm", "id", "student_id"},
    "roll_no": {"roll_no", "roll", "roll_number", "rollno"},
    "full_name": {"full_name", "name", "student_name", "student"},
    "class_name": {"class_name", "class", "grade", "standard", "std"},
    "section": {"section", "sec"},
    "stream": {"stream", "subject_stream"},
    "father_name": {"father_name", "father", "fathers_name", "guardian", "guardian_name"},
    "mother_name": {"mother_name", "mother", "mothers_name"},
    "phone": {"phone", "mobile", "contact", "phone_no", "mobile_no", "parent_phone"},
    "email": {"email", "email_id"},
    "address": {"address", "residence", "city"},
    "dob": {"dob", "date_of_birth", "birth_date"},
    "gender": {"gender", "sex"},
    "previous_year_debt": {"pending_fee", "pending_fees", "pending", "previous_year_debt", "old_pending", "arrears", "due_fee", "balance_due", "annual_fee", "total_fee", "fee", "fees"},
    "uses_transport": {"uses_transport", "transport", "bus"},
    "village_name": {"village_name", "village", "route", "bus_stop"},
    "is_new_admission": {"is_new_admission", "new_admission", "admission_type"},
    "concession": {"concession", "discount"},
    "photo_url": {"photo_url", "photo", "image", "avatar"},
    "status": {"status"},
}


DEFAULT_CLASSES = [
    "Nursery", "LKG", "UKG",
    "Class I", "Class II", "Class III", "Class IV", "Class V",
    "Class VI", "Class VII", "Class VIII", "Class IX", "Class X",
    "Class XI", "Class XII"
]

ADMISSION_ELIGIBLE_CLASSES = {"Nursery", "Class I", "Class VI", "Class IX", "Class XI"}


def _ensure_default_fee_master(db: Session):
    existing = {c.class_name for c in db.query(ClassFeeStructure).all()}
    added = False
    for idx, cls_name in enumerate(DEFAULT_CLASSES):
        if cls_name not in existing:
            default_monthly = 1200.0 + (idx * 100.0)
            db.add(ClassFeeStructure(
                class_name=cls_name,
                monthly_fee=default_monthly,
                admission_charge=2500.0 if cls_name in ADMISSION_ELIGIBLE_CLASSES else 0.0,
                annual_months=12,
            ))
            added = True
    if added:
        db.commit()


def _canonical_class_key(class_name: str) -> str:
    s = (class_name or "").strip().lower()
    if s.startswith("nursery"):
        return "nursery"
    if s.startswith("lkg"):
        return "lkg"
    if s.startswith("ukg"):
        return "ukg"
    m_num = re.match(r"^(?:class\s+)?(\d+)(?:st|nd|rd|th)?\b", s)
    if m_num:
        return f"grade_{m_num.group(1)}"
    m_rom = re.match(r"^(?:class\s+)?(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)\b", s)
    if m_rom:
        return f"grade_{_ROMAN_TO_INT[m_rom.group(1)]}"
    return s


def _find_class_fee_rule(db: Session, class_name: str) -> Optional[ClassFeeStructure]:
    exact = db.query(ClassFeeStructure).filter(ClassFeeStructure.class_name == class_name).first()
    if exact:
        return exact
    key = _canonical_class_key(class_name)
    for row in db.query(ClassFeeStructure).all():
        if _canonical_class_key(row.class_name) == key:
            return row
    return None


def _auto_calculate_student_fee(db: Session, student: Student, preserve_overrides: bool = False):
    """Calculate tuition, admission, transport, and total net fee from master structures."""
    _ensure_default_fee_master(db)
    cls_rule = _find_class_fee_rule(db, student.class_name)
    months = cls_rule.annual_months if cls_rule else 12
    is_eligible_adm = (
        student.class_name in ADMISSION_ELIGIBLE_CLASSES
        or _canonical_class_key(student.class_name) in {"nursery", "grade_1", "grade_6", "grade_9", "grade_11"}
    )
    if cls_rule:
        if not (preserve_overrides and float(student.tuition_fee or 0.0) > 0.0):
            student.tuition_fee = float(cls_rule.monthly_fee or 0.0) * months
        # Admission charge applies only to Class I, VI, IX, XI when new admission
        student.admission_fee = (
            float(cls_rule.admission_charge or 0.0)
            if (student.is_new_admission and is_eligible_adm)
            else 0.0
        )

    if student.uses_transport:
        if not (preserve_overrides and float(student.transport_fee or 0.0) > 0.0):
            if student.village_name:
                vil = db.query(TransportVillage).filter(
                    func.lower(TransportVillage.village_name) == student.village_name.strip().lower()
                ).first()
                if vil:
                    student.transport_fee = float(vil.monthly_fee or 0.0) * months
    else:
        student.transport_fee = 0.0

    student.annual_fee = max(
        0.0,
        float(student.tuition_fee or 0.0)
        + float(student.transport_fee or 0.0)
        + float(student.dress_fee or 0.0)
        + float(student.admission_fee or 0.0)
        + float(student.additional_charges or 0.0)
        + float(student.previous_year_debt or 0.0)
        - float(student.concession or 0.0),
    )


def _map_row_dict(headers: List[str], values: List[str]) -> Dict[str, str]:
    norm_headers = [_normalize_header(h) for h in headers]
    mapped: Dict[str, str] = {}
    for idx, nh in enumerate(norm_headers):
        val = values[idx].strip() if idx < len(values) else ""
        for target_field, aliases in HEADER_ALIASES.items():
            if nh in aliases and target_field not in mapped:
                mapped[target_field] = val
                break
    return mapped


@router.get("/", response_model=List[StudentResponse])
def list_students(
    class_name: Optional[str] = None,
    section: Optional[str] = None,
    stream: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    query = db.query(Student).options(selectinload(Student.fee_payments))
    if class_name and class_name != "All":
        query = query.filter(Student.class_name == class_name)
    if section and section != "All":
        query = query.filter(Student.section == ("" if section == "__NONE__" else section))
    if stream and stream != "All":
        query = query.filter(Student.stream == ("" if stream == "__NONE__" else stream))
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (Student.full_name.ilike(term))
            | (Student.roll_no.ilike(term))
            | (Student.admission_no.ilike(term))
            | (Student.father_name.ilike(term))
            | (Student.phone.ilike(term))
        )
    students = query.order_by(Student.class_name.asc(), Student.roll_no.asc()).all()
    group_ids = {s.family_group_id for s in students if s.family_group_id}
    siblings_by_group: Dict[str, List[Student]] = {}
    if group_ids:
        all_group_members = (
            db.query(Student)
            .options(selectinload(Student.fee_payments))
            .filter(Student.family_group_id.in_(group_ids))
            .order_by(Student.class_name.asc(), Student.roll_no.asc())
            .all()
        )
        for m in all_group_members:
            if m.family_group_id:
                siblings_by_group.setdefault(m.family_group_id, []).append(m)
    return [_serialize_student(s, siblings_by_group=siblings_by_group) for s in students]


_ROMAN_TO_INT = {
    "i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5, "vi": 6,
    "vii": 7, "viii": 8, "ix": 9, "x": 10, "xi": 11, "xii": 12,
}


def parse_class_section_stream(
    raw_class: str, raw_section: str = "", raw_stream: str = ""
) -> tuple[str, str, str]:
    """Normalize raw class like 'Nursery A', 'LKG', '6th B', '11th Arts' into (class_name, section, stream)."""
    cls = re.sub(r"\s+", " ", (raw_class or "").strip())
    sec = (raw_section or "").strip()
    stm = (raw_stream or "").strip()
    if not cls:
        return "", sec, stm

    low = cls.lower().replace(".", "")
    m_pre = re.match(r"^(nursery|lkg|ukg)(?:\s+([a-z]))?$", low)
    if m_pre:
        base_map = {"nursery": "Nursery", "lkg": "L.K.G", "ukg": "U.K.G"}
        base = base_map[m_pre.group(1)]
        if m_pre.group(2) and not sec:
            sec = m_pre.group(2).upper()
        return base, sec, stm

    m_grade = re.match(r"^(?:class\s+)?(\d+)(?:st|nd|rd|th)?(?:\s+(.+))?$", cls, re.I)
    if not m_grade:
        m_rom = re.match(r"^(?:class\s+)?(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)(?:\s+(.+))?$", cls, re.I)
        if m_rom:
            num = _ROMAN_TO_INT[m_rom.group(1).lower()]
            rest = (m_rom.group(2) or "").strip()
        else:
            return cls, sec, stm
    else:
        num = int(m_grade.group(1))
        rest = (m_grade.group(2) or "").strip()

    suffix = "th" if 11 <= (num % 100) <= 13 else {1: "st", 2: "nd", 3: "rd"}.get(num % 10, "th")
    base = f"{num}{suffix}"

    if rest:
        if re.fullmatch(r"[A-Za-z]", rest):
            if not sec:
                sec = rest.upper()
        else:
            m_st_sec = re.match(r"^(.+?)\s+([A-Za-z])$", rest)
            if m_st_sec:
                if not stm:
                    stm = m_st_sec.group(1).strip()
                if not sec:
                    sec = m_st_sec.group(2).upper()
            elif not stm:
                stm = rest
    return base, sec, stm


def _class_sort_key(cls_name: str):
    """Sort school classes in academic sequence: Nursery -> L.K.G -> U.K.G -> 1st -> ... -> 12th -> Alumni."""
    s = (cls_name or "").strip().lower().replace(".", "")
    if s.startswith("nursery"):
        rank = 0
    elif s.startswith("lkg"):
        rank = 1
    elif s.startswith("ukg"):
        rank = 2
    elif s == "alumni":
        rank = 99
    else:
        m_num = re.match(r"^(?:class\s+)?(\d+)(?:st|nd|rd|th)?\b", s)
        m_rom = re.match(r"^(?:class\s+)?(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)\b", s)
        if m_num:
            rank = 2 + int(m_num.group(1))
        elif m_rom:
            rank = 2 + _ROMAN_TO_INT[m_rom.group(1)]
        else:
            rank = 50
    return (rank, s)


@router.get("/classes")
def get_class_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    rows = (
        db.query(Student.class_name, func.count(Student.id))
        .group_by(Student.class_name)
        .all()
    )
    rows.sort(key=lambda r: _class_sort_key(r[0]))
    total = sum(count for _, count in rows)

    pill_rows = (
        db.query(Student.class_name, Student.section, Student.stream, func.count(Student.id))
        .group_by(Student.class_name, Student.section, Student.stream)
        .all()
    )
    pill_rows.sort(key=lambda r: (_class_sort_key(r[0]), (r[2] or "").lower(), (r[1] or "").lower()))
    pills = []
    for cls, sec, stm, count in pill_rows:
        sec_clean = (sec or "").strip()
        stm_clean = (stm or "").strip()
        label = cls
        if stm_clean:
            label = f"{label} • {stm_clean}"
        if sec_clean:
            label = f"{label} ({sec_clean})"
        pills.append({
            "key": f"{cls}||{sec_clean}||{stm_clean}",
            "label": label,
            "class_name": cls,
            "section": sec_clean,
            "stream": stm_clean,
            "count": count,
        })

    return {
        "total": total,
        "classes": [{"class_name": cls, "count": count} for cls, count in rows],
        "pills": pills,
    }


@router.get("/lookup", response_model=List[StudentResponse])
def lookup_student_for_fee(
    class_name: Optional[str] = None,
    roll_no: Optional[str] = None,
    query_str: Optional[str] = Query(default=None, alias="q"),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    q = db.query(Student).options(selectinload(Student.fee_payments))
    if class_name and class_name != "All":
        q = q.filter(Student.class_name == class_name)
    if roll_no:
        q = q.filter(Student.roll_no.ilike(f"%{roll_no.strip()}%"))
    if query_str:
        term = f"%{query_str.strip()}%"
        q = q.filter(
            (Student.full_name.ilike(term))
            | (Student.roll_no.ilike(term))
            | (Student.admission_no.ilike(term))
        )
    students = q.order_by(Student.class_name.asc(), Student.roll_no.asc()).limit(25).all()
    group_ids = {s.family_group_id for s in students if s.family_group_id}
    siblings_by_group: Dict[str, List[Student]] = {}
    if group_ids:
        all_group_members = (
            db.query(Student)
            .options(selectinload(Student.fee_payments))
            .filter(Student.family_group_id.in_(group_ids))
            .order_by(Student.class_name.asc(), Student.roll_no.asc())
            .all()
        )
        for m in all_group_members:
            if m.family_group_id:
                siblings_by_group.setdefault(m.family_group_id, []).append(m)
    return [_serialize_student(s, siblings_by_group=siblings_by_group) for s in students]


@router.get("/sample-csv")
def download_sample_csv(admin: User = Depends(get_current_active_admin)):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Admission No", "Roll No", "Full Name", "Class", "Section",
        "Father Name", "Mother Name", "Phone", "Address", "Pending Fee"
    ])
    writer.writerow([
        "NJ-2026-001", "101", "Aarav Sharma", "Class X", "A",
        "Rajesh Sharma", "Sunita Sharma", "9812345678", "Samalkha, Karnal", "5000"
    ])
    writer.writerow([
        "NJ-2026-002", "102", "Ananya Verma", "Class X", "A",
        "Suresh Verma", "Kavita Verma", "9898765432", "Samalkha, Karnal", "0"
    ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=navjyoti_students_template.csv"},
    )


@router.get("/fees/recent")
def get_recent_fee_payments(
    limit: int = 20,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    payments = (
        db.query(FeePayment)
        .order_by(FeePayment.id.desc())
        .limit(limit)
        .all()
    )
    results = []
    for p in payments:
        s = p.student
        results.append({
            "id": p.id,
            "receipt_no": p.receipt_no,
            "student_id": p.student_id,
            "student_name": s.full_name if s else "Unknown",
            "class_name": s.class_name if s else "",
            "section": s.section if s else "",
            "roll_no": s.roll_no if s else "",
            "admission_no": s.admission_no if s else "",
            "father_name": s.father_name if s else "",
            "amount_paid": p.amount_paid,
            "payment_mode": p.payment_mode,
            "fee_period": p.fee_period,
            "payment_date": p.payment_date,
            "remarks": p.remarks or "",
            "collected_by": p.collected_by or "",
            "student_details": _serialize_student(s) if s else None,
        })
    return results


def _query_fee_ledger(
    db: Session,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    month: Optional[str] = None,
    class_name: Optional[str] = None,
    payment_mode: Optional[str] = None,
):
    q = db.query(FeePayment).join(Student, FeePayment.student_id == Student.id)
    if month:
        q = q.filter(FeePayment.payment_date.like(f"{month.strip()}%"))
    if start_date:
        q = q.filter(FeePayment.payment_date >= start_date.strip())
    if end_date:
        q = q.filter(FeePayment.payment_date <= end_date.strip())
    if class_name and class_name != "All":
        q = q.filter(Student.class_name == class_name)
    if payment_mode and payment_mode != "All":
        q = q.filter(FeePayment.payment_mode == payment_mode)

    payments = q.order_by(FeePayment.payment_date.desc(), FeePayment.id.desc()).all()
    entries = []
    total_collected = 0.0
    cash_total = 0.0
    upi_total = 0.0
    bank_total = 0.0

    for p in payments:
        s = p.student
        amt = float(p.amount_paid or 0.0)
        total_collected += amt
        if p.payment_mode == "Cash":
            cash_total += amt
        elif p.payment_mode == "UPI":
            upi_total += amt
        else:
            bank_total += amt

        entries.append({
            "id": p.id,
            "receipt_no": p.receipt_no,
            "payment_date": p.payment_date,
            "student_id": p.student_id,
            "admission_no": s.admission_no if s else "",
            "roll_no": s.roll_no if s else "",
            "student_name": s.full_name if s else "Unknown",
            "class_name": s.class_name if s else "",
            "section": s.section if s else "",
            "father_name": s.father_name if s else "",
            "fee_period": p.fee_period,
            "payment_mode": p.payment_mode,
            "amount_paid": amt,
            "collected_by": p.collected_by or "",
            "remarks": p.remarks or "",
            "student_details": _serialize_student(s) if s else None,
        })

    return {
        "summary": {
            "total_collected": total_collected,
            "total_receipts": len(entries),
            "cash_total": cash_total,
            "upi_total": upi_total,
            "bank_total": bank_total,
        },
        "entries": entries,
    }


@router.get("/fees/ledger")
def get_fee_ledger(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    month: Optional[str] = None,
    class_name: Optional[str] = None,
    payment_mode: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    return _query_fee_ledger(db, start_date, end_date, month, class_name, payment_mode)


@router.get("/fees/ledger/csv")
def export_fee_ledger_csv(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    month: Optional[str] = None,
    class_name: Optional[str] = None,
    payment_mode: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    ledger = _query_fee_ledger(db, start_date, end_date, month, class_name, payment_mode)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Receipt No", "Payment Date", "Admission No", "Roll No",
        "Student Name", "Class", "Section", "Father Name",
        "Fee Period", "Payment Mode", "Amount Paid (INR)", "Collected By", "Remarks"
    ])
    for row in ledger["entries"]:
        writer.writerow([
            row["receipt_no"],
            row["payment_date"],
            row["admission_no"],
            row["roll_no"],
            row["student_name"],
            row["class_name"],
            row["section"],
            row["father_name"],
            row["fee_period"],
            row["payment_mode"],
            row["amount_paid"],
            row["collected_by"],
            row["remarks"],
        ])
    writer.writerow([])
    writer.writerow(["", "", "", "", "", "", "", "", "", "TOTAL COLLECTED", ledger["summary"]["total_collected"], "", ""])
    output.seek(0)
    tag = month or (f"{start_date}_to_{end_date}" if start_date and end_date else "all")
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=navjyoti_fee_ledger_{tag}.csv"},
    )


def _format_whatsapp_phone(raw: str) -> Optional[str]:
    digits = re.sub(r"\D", "", raw or "")
    if not digits:
        return None
    if len(digits) == 10:
        return f"91{digits}"
    if len(digits) == 11 and digits.startswith("0"):
        return f"91{digits[1:]}"
    if len(digits) >= 11:
        return digits
    return None


def _is_whatsapp_configured() -> bool:
    provider = (settings.WHATSAPP_PROVIDER or "meta").strip().lower()
    if provider == "bridge":
        return bool(settings.WHATSAPP_BRIDGE_URL.strip())
    return bool(settings.WHATSAPP_PHONE_NUMBER_ID.strip() and settings.WHATSAPP_ACCESS_TOKEN.strip())


@router.get("/pending-notices/config")
def get_pending_notices_whatsapp_config(admin: User = Depends(get_current_active_admin)):
    return {
        "configured": _is_whatsapp_configured(),
        "provider": (settings.WHATSAPP_PROVIDER or "meta").strip().lower(),
    }


@router.post("/pending-notices/send")
def send_pending_notices_whatsapp(
    payload: PendingNoticeSendRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    if not payload.student_ids:
        raise HTTPException(status_code=400, detail="No students selected.")

    provider = (settings.WHATSAPP_PROVIDER or "meta").strip().lower()
    if not _is_whatsapp_configured():
        if provider == "bridge":
            raise HTTPException(
                status_code=400,
                detail="WhatsApp Bridge is not configured. Set WHATSAPP_BRIDGE_URL in backend/.env.",
            )
        raise HTTPException(
            status_code=400,
            detail="Meta WhatsApp Cloud API is not configured. Set WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN in backend/.env.",
        )

    students = db.query(Student).filter(Student.id.in_(payload.student_ids)).all()
    sent_ids: List[int] = []
    failed: List[Dict[str, Any]] = []
    skipped: List[Dict[str, Any]] = []

    with httpx.Client(timeout=15.0) as client:
        for st in students:
            s_data = _serialize_student(st)
            raw_phone = s_data["phone"] or s_data["father_phone"] or s_data["mother_phone"] or ""
            phone = _format_whatsapp_phone(raw_phone)
            if not phone:
                skipped.append({"id": st.id, "name": st.full_name, "reason": "No valid phone number"})
                continue

            pending_amt = (
                s_data["family_balance_due"]
                if len(s_data["siblings"]) > 0
                else s_data["balance_due"]
            )
            msg = (
                payload.template
                .replace("{student_name}", s_data["full_name"])
                .replace("{class_name}", f"{s_data['class_name']} ({s_data['section']})")
                .replace("{roll_no}", s_data["roll_no"])
                .replace("{pending_amount}", f"{pending_amt:,.0f}")
                .replace("{school_name}", settings.SCHOOL_NAME)
            )

            try:
                if provider == "bridge":
                    headers = {"Content-Type": "application/json"}
                    if settings.WHATSAPP_ACCESS_TOKEN:
                        headers["Authorization"] = f"Bearer {settings.WHATSAPP_ACCESS_TOKEN}"
                    resp = client.post(
                        settings.WHATSAPP_BRIDGE_URL.strip(),
                        headers=headers,
                        json={"phone": phone, "message": msg, "student_id": st.id},
                    )
                else:
                    graph_url = f"https://graph.facebook.com/{settings.WHATSAPP_API_VERSION}/{settings.WHATSAPP_PHONE_NUMBER_ID.strip()}/messages"
                    resp = client.post(
                        graph_url,
                        headers={
                            "Authorization": f"Bearer {settings.WHATSAPP_ACCESS_TOKEN.strip()}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "messaging_product": "whatsapp",
                            "to": phone,
                            "type": "text",
                            "text": {"body": msg},
                        },
                    )

                if 200 <= resp.status_code < 300:
                    sent_ids.append(st.id)
                else:
                    failed.append({
                        "id": st.id,
                        "name": st.full_name,
                        "error": resp.text[:160],
                    })
            except Exception as exc:
                failed.append({"id": st.id, "name": st.full_name, "error": str(exc)})

    return {
        "sent": len(sent_ids),
        "failed": len(failed),
        "skipped": len(skipped),
        "sent_ids": sent_ids,
        "failed_details": failed,
        "skipped_details": skipped,
    }


@router.get("/fee-master")
def get_fee_master(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    _ensure_default_fee_master(db)
    all_classes = db.query(ClassFeeStructure).all()
    order_map = {c: i for i, c in enumerate(DEFAULT_CLASSES)}
    all_classes.sort(key=lambda x: order_map.get(x.class_name, 999))
    villages = db.query(TransportVillage).order_by(TransportVillage.village_name.asc()).all()
    return {
        "classes": [
            {
                "id": c.id,
                "class_name": c.class_name,
                "monthly_fee": c.monthly_fee,
                "admission_charge": c.admission_charge,
                "annual_months": c.annual_months,
            }
            for c in all_classes
        ],
        "villages": [
            {"id": v.id, "village_name": v.village_name, "monthly_fee": v.monthly_fee}
            for v in villages
        ],
    }


@router.put("/fee-master/classes")
def update_class_fee_master(
    payload: ClassFeeBulkUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    _ensure_default_fee_master(db)
    for item in payload.classes:
        row = db.query(ClassFeeStructure).filter(ClassFeeStructure.class_name == item.class_name).first()
        if row:
            row.monthly_fee = item.monthly_fee
            row.admission_charge = item.admission_charge
            row.annual_months = item.annual_months
        else:
            db.add(ClassFeeStructure(**item.model_dump()))
    db.commit()

    if payload.recalculate_students:
        for st in db.query(Student).all():
            _auto_calculate_student_fee(db, st)
        db.commit()

    return {"message": "Class fee structure saved successfully"}


@router.post("/fee-master/villages")
def add_transport_village(
    payload: TransportVillageCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    name = payload.village_name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Village name is required")
    existing = db.query(TransportVillage).filter(func.lower(TransportVillage.village_name) == name.lower()).first()
    if existing:
        existing.monthly_fee = payload.monthly_fee
        db.commit()
        db.refresh(existing)
        return existing
    vil = TransportVillage(village_name=name, monthly_fee=payload.monthly_fee)
    db.add(vil)
    db.commit()
    db.refresh(vil)
    return vil


@router.delete("/fee-master/villages/{village_id}")
def delete_transport_village(
    village_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    vil = db.query(TransportVillage).filter(TransportVillage.id == village_id).first()
    if not vil:
        raise HTTPException(status_code=404, detail="Village not found")
    db.delete(vil)
    db.commit()
    background_tasks.add_task(sync_fee_sheet)
    return {"message": "Village deleted"}


@router.post("/bulk-promote")
def bulk_promote_students(
    payload: BulkPromoteRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    if not payload.student_ids:
        raise HTTPException(status_code=400, detail="No students selected")
    students = db.query(Student).filter(Student.id.in_(payload.student_ids)).all()
    promoted_count = 0
    for st in students:
        if payload.carry_forward_debt:
            receipts_paid = sum((p.amount_paid or 0.0) for p in (st.fee_payments or []))
            total_paid = float(st.opening_paid or 0.0) + receipts_paid
            unpaid = max(0.0, float(st.annual_fee or 0.0) - total_paid)
            st.previous_year_debt = unpaid

        old_cls = st.class_name
        st.class_name = payload.target_class
        st.is_new_admission = False
        if payload.target_class == "Alumni":
            st.status = "Alumni"
        else:
            st.status = "Active"
            _auto_calculate_student_fee(db, st, preserve_overrides=False)
        st.photo_url, st.documents_json = move_student_folder_and_urls(
            old_cls,
            st.full_name,
            st.admission_no,
            st.class_name,
            st.full_name,
            st.admission_no,
            st.photo_url or "",
            st.documents_json or "[]",
        )
        promoted_count += 1

    db.commit()
    background_tasks.add_task(sync_fee_sheet)
    return {"promoted": promoted_count, "target_class": payload.target_class}


@router.post("/apply-session-fees")
def apply_new_session_fees(
    payload: BulkDeleteRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    """Apply new session master fees on top of existing Pending Fee (previous_year_debt) for selected students."""
    if not payload.student_ids:
        raise HTTPException(status_code=400, detail="No students selected")
    students = db.query(Student).filter(Student.id.in_(payload.student_ids)).all()
    applied = 0
    skipped_already_applied = 0
    for st in students:
        if float(st.tuition_fee or 0.0) > 0.0:
            skipped_already_applied += 1
            continue
        _auto_calculate_student_fee(db, st, preserve_overrides=True)
        applied += 1

    db.commit()
    background_tasks.add_task(sync_fee_sheet)
    return {"applied": applied, "skipped_already_applied": skipped_already_applied}


@router.post("/bulk-delete")
def bulk_delete_students(
    payload: BulkDeleteRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    if not payload.student_ids:
        raise HTTPException(status_code=400, detail="No students selected")
    db.query(FeePayment).filter(FeePayment.student_id.in_(payload.student_ids)).delete(synchronize_session=False)
    count = db.query(Student).filter(Student.id.in_(payload.student_ids)).delete(synchronize_session=False)
    db.commit()
    from app.core.storage import sync_all_storage
    background_tasks.add_task(sync_all_storage)
    background_tasks.add_task(sync_fee_sheet)
    return {"deleted": count}


def _extract_text_from_pdf(raw: bytes) -> str:
    """Best-effort pure-Python PDF text extractor for FlateDecode & plain text streams."""
    chunks: List[str] = []
    for match in re.finditer(rb"stream[\r\n]+(.*?)[\r\n]+endstream", raw, re.S):
        stream_data = match.group(1)
        try:
            decoded = zlib.decompress(stream_data)
        except Exception:
            decoded = stream_data
        text = decoded.decode("latin-1", errors="ignore")
        for t in re.findall(r"\(([^()]{1,200})\)\s*Tj", text):
            chunks.append(t)
        for arr in re.findall(r"\[(.*?)\]\s*TJ", text, re.S):
            parts = re.findall(r"\(([^()]{1,200})\)", arr)
            if parts:
                chunks.append("".join(parts))
    return "\n".join(chunks)


def _extract_text_from_docx(raw: bytes) -> str:
    try:
        with zipfile.ZipFile(io.BytesIO(raw)) as zf:
            if "word/document.xml" not in zf.namelist():
                return ""
            root = ET.fromstring(zf.read("word/document.xml"))
            return " ".join(el.text for el in root.iter() if el.text)
    except Exception:
        return ""


def _extract_text_via_windows_ocr(file_path: str) -> str:
    """Run built-in Windows 10/11 Media.Ocr on an image file if available (skipped on Linux/macOS)."""
    if platform.system() != "Windows":
        return ""
    abs_path = os.path.abspath(file_path).replace("'", "''")
    ps_script = f"""
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
function Await($op, $type) {{
  $m = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{ $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.IsGenericMethod }} | Select-Object -First 1
  $t = $m.MakeGenericMethod($type).Invoke($null, @($op))
  $t.Wait()
  return $t.Result
}}
$file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync('{abs_path}')) ([Windows.Storage.StorageFile])
$stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$ocr = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$res = Await ($ocr.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
Write-Output $res.Text
"""
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            timeout=12,
        )
        if proc.returncode == 0:
            return proc.stdout.strip()
    except Exception:
        pass
    return ""


def _extract_text_via_ocr_space(contents: bytes, filename: str) -> str:
    """Cross-platform OCR via OCR.space REST API (runs on Render Linux with 0 MB local model RAM)."""
    import mimetypes
    import httpx
    api_key = os.getenv("OCR_SPACE_API_KEY", "helloworld")
    fname = filename or "document.jpg"
    ext = os.path.splitext(fname)[1].lower()
    mime = mimetypes.guess_type(fname)[0] or ("application/pdf" if ext == ".pdf" else "image/jpeg")
    filetype = "PDF" if ext == ".pdf" else ext.lstrip(".").upper() or "JPG"

    for engine in ("2", "1"):
        try:
            with httpx.Client(timeout=25.0) as client:
                resp = client.post(
                    "https://api.ocr.space/parse/image",
                    data={"apikey": api_key, "language": "eng", "OCREngine": engine, "filetype": filetype},
                    files={"file": (fname, contents, mime)},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    parsed = data.get("ParsedResults") or []
                    text_out = "\n".join(str(p.get("ParsedText") or "") for p in parsed).strip()
                    if text_out:
                        return text_out
        except Exception:
            pass
    return ""


def _extract_document_text(contents: bytes, ext_lower: str, filename: str, file_path: Optional[str] = None) -> str:
    text = ""
    if ext_lower == ".pdf":
        text = _extract_text_from_pdf(contents)
        if not text.strip():
            text = _extract_text_via_ocr_space(contents, filename)
    elif ext_lower == ".docx":
        text = _extract_text_from_docx(contents)
    elif ext_lower == ".txt":
        text = contents.decode("utf-8", errors="ignore")
    elif ext_lower in {".jpg", ".jpeg", ".png", ".webp"}:
        if file_path:
            text = _extract_text_via_windows_ocr(file_path)
        if not text.strip():
            text = _extract_text_via_ocr_space(contents, filename)
    return text


def _parse_identity_fields(text: str) -> Dict[str, str]:
    extracted = {"full_name": "", "father_name": "", "mother_name": "", "dob": "", "aadhaar_no": "", "gender": ""}
    if not text:
        return extracted

    clean = re.sub(r"\s+", " ", text).strip()

    # Aadhaar Number (12 digits, e.g. 1234 5678 9012)
    m_aadhaar = re.search(r"\b([2-9]\d{3})\s*[- ]?\s*(\d{4})\s*[- ]?\s*(\d{4})\b", clean)
    if m_aadhaar:
        extracted["aadhaar_no"] = f"{m_aadhaar.group(1)} {m_aadhaar.group(2)} {m_aadhaar.group(3)}"

    # Gender
    m_gender = re.search(r"\b(Male|Female|Transgender)\b", clean, re.I)
    if m_gender:
        extracted["gender"] = m_gender.group(1).capitalize()

    # Name (explicit label)
    m_name = re.search(
        r"(?:Student\s*Name|Candidate\s*Name|Child\s*Name|Full\s*Name|Name)\s*[:\-]\s*([A-Za-z][A-Za-z .]{1,50}?)(?=\s+(?:Father|Mother|DOB|Date|Gender|S/O|D/O|C/O|Roll|Class|Address|Aadhaar|$))",
        clean,
        re.I,
    )
    if m_name:
        extracted["full_name"] = m_name.group(1).strip(" .:-")

    # Father Name (including Aadhaar S/O, D/O, C/O)
    m_father = re.search(
        r"(?:Father(?:'s)?\s*Name|F/Name|S/O|D/O|C/O)\s*[:\-]?\s*([A-Za-z][A-Za-z .]{1,50}?)(?=\s+(?:Mother|DOB|Date|Gender|Roll|Class|Address|Phone|Mobile|Aadhaar|VTC|PO|Dist|State|\d{4}|$))",
        clean,
        re.I,
    )
    if m_father:
        extracted["father_name"] = m_father.group(1).strip(" .:-,")

    # Mother Name
    m_mother = re.search(
        r"(?:Mother(?:'s)?\s*Name|M/Name)\s*[:\-]?\s*([A-Za-z][A-Za-z .]{1,50}?)(?=\s+(?:Father|DOB|Date|Gender|Roll|Class|Address|Phone|Mobile|Aadhaar|$))",
        clean,
        re.I,
    )
    if m_mother:
        extracted["mother_name"] = m_mother.group(1).strip(" .:-")

    # DOB
    m_dob = re.search(
        r"(?:DOB|Date\s*of\s*Birth|Birth\s*Date)\s*[:\-]?\s*(\d{2}[/-]\d{2}[/-]\d{4}|\d{4}[/-]\d{2}[/-]\d{2})",
        clean,
        re.I,
    )
    if not m_dob:
        m_dob = re.search(r"\b(\d{2}[/-]\d{2}[/-](?:19|20)\d{2})\b", clean)
    if m_dob:
        raw_d = m_dob.group(1).replace("/", "-")
        parts = raw_d.split("-")
        if len(parts) == 3 and len(parts[2]) == 4:
            extracted["dob"] = f"{parts[2]}-{parts[1].zfill(2)}-{parts[0].zfill(2)}"
        else:
            extracted["dob"] = raw_d

    # Fallback Name from line-by-line Aadhaar layout (line right before DOB / Year of Birth)
    if not extracted["full_name"]:
        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
        skip_words = ("government", "india", "unique", "identification", "authority", "aadhaar", "enrollment", "vid", "dob", "year", "male", "female", "address", "help@")
        for idx, ln in enumerate(lines):
            if re.search(r"(?:DOB|Year\s*of\s*Birth|\d{2}[/-]\d{2}[/-]\d{4})", ln, re.I):
                for back in range(1, min(4, idx + 1)):
                    cand = re.sub(r"[^A-Za-z .]", "", lines[idx - back]).strip()
                    if cand and len(cand) >= 3 and not any(w in cand.lower() for w in skip_words):
                        extracted["full_name"] = cand
                        break
                if extracted["full_name"]:
                    break

    return extracted


@router.post("/extract-document")
async def upload_and_extract_student_document(
    file: UploadFile = File(...),
    admin: User = Depends(get_current_active_admin),
):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    filename = file.filename or "document"
    _, ext = os.path.splitext(filename)
    ext_lower = ext.lower()
    allowed = {".jpg", ".jpeg", ".png", ".webp", ".pdf", ".doc", ".docx", ".txt"}
    if ext_lower not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported document format '{ext_lower}'.")

    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="Document exceeds 10 MB limit.")

    unique_name = f"{uuid.uuid4().hex}{ext_lower}"
    folder_key = "student_management/pending_verification"
    local_dir = os.path.join(settings.UPLOAD_DIR, *folder_key.split("/"))
    os.makedirs(local_dir, exist_ok=True)
    file_path = os.path.join(local_dir, unique_name)
    with open(file_path, "wb") as f:
        f.write(contents)

    text = _extract_document_text(contents, ext_lower, filename, file_path=file_path)

    doc_url = f"/uploads/{folder_key}/{unique_name}"
    from app.core.gdrive import gdrive_enabled, upload_bytes_to_gdrive
    if gdrive_enabled():
        try:
            fid = upload_bytes_to_gdrive(
                contents=contents,
                filename=filename or unique_name,
                mime_type=file.content_type or "application/octet-stream",
                folder_path=folder_key,
                make_public=False,
            )
            doc_url = f"/api/upload/gdrive/{fid}"
        except Exception:
            pass

    extracted = _parse_identity_fields(text)
    return {
        "filename": unique_name,
        "original_name": filename,
        "url": sign_media_url(doc_url),
        "extracted": extracted,
        "raw_text_found": bool(text.strip()),
    }


@router.post("/{student_id}/extract-aadhaar", response_model=StudentResponse)
def extract_aadhaar_from_student_documents(
    student_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    """Extract Aadhaar number (and empty identity fields) from a student's uploaded Aadhaar document."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    docs = json.loads(student.documents_json or "[]") if student.documents_json else []
    aadhaar_docs = [
        d for d in docs
        if isinstance(d, dict) and re.search(r"aadhaar|aadhar", f"{d.get('doc_type', '')} {d.get('title', '')} {d.get('file_name', '')}", re.I)
    ]
    target_docs = aadhaar_docs or [d for d in docs if isinstance(d, dict)]
    if not target_docs:
        return _serialize_student(student)

    from app.core.gdrive import gdrive_enabled, download_gdrive_file
    for doc in target_docs:
        url = str(doc.get("url") or "")
        fname = str(doc.get("file_name") or doc.get("title") or "aadhaar.jpg")
        _, ext = os.path.splitext(fname)
        ext_lower = ext.lower() or ".jpg"
        raw_bytes: Optional[bytes] = None

        m_gd = re.search(r"/api/upload/gdrive/(?:public/)?([A-Za-z0-9_-]+)", url)
        if m_gd and gdrive_enabled():
            try:
                raw_bytes, _, gname = download_gdrive_file(m_gd.group(1))
                _, gext = os.path.splitext(gname)
                if gext:
                    ext_lower = gext.lower()
                fname = gname or fname
            except Exception:
                raw_bytes = None
        elif url.startswith("/uploads/"):
            rel = url.split("?", 1)[0].removeprefix("/uploads/")
            local_p = os.path.join(settings.UPLOAD_DIR, *rel.split("/"))
            if os.path.isfile(local_p):
                with open(local_p, "rb") as f:
                    raw_bytes = f.read()

        if not raw_bytes:
            continue

        text = _extract_document_text(raw_bytes, ext_lower, fname)
        parsed = _parse_identity_fields(text)
        changed = False
        if parsed.get("aadhaar_no") and not (student.aadhaar_no or "").strip():
            student.aadhaar_no = parsed["aadhaar_no"]
            changed = True
        if parsed.get("dob") and not (student.dob or "").strip():
            student.dob = parsed["dob"]
            changed = True
        if parsed.get("father_name") and not (student.father_name or "").strip():
            student.father_name = parsed["father_name"]
            changed = True
        if parsed.get("gender") and not (student.gender or "").strip():
            student.gender = parsed["gender"]
            changed = True
        if changed:
            db.commit()
            db.refresh(student)
        if (student.aadhaar_no or "").strip():
            break

    return _serialize_student(student)


@router.post("/", response_model=StudentResponse)
def create_student(
    payload: StudentCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    dup_adm = db.query(Student).filter(Student.admission_no == payload.admission_no).first()
    if dup_adm:
        raise HTTPException(
            status_code=400,
            detail=f"Duplicate Admission No '{payload.admission_no}': a student with this Admission No already exists."
        )

    dup_roll = db.query(Student).filter(
        Student.class_name == payload.class_name,
        Student.roll_no == payload.roll_no,
    ).first()
    if dup_roll:
        raise HTTPException(
            status_code=400,
            detail=f"Duplicate Roll No '{payload.roll_no}' in {payload.class_name}: already assigned to {dup_roll.full_name}."
        )

    data = payload.model_dump()
    docs = data.pop("documents", [])
    data["documents_json"] = json.dumps(docs)
    student = Student(**data)
    if "tuition_fee" in update_data or "annual_fee" in update_data:
        student.annual_fee = max(
            0.0,
            float(student.tuition_fee or 0.0)
            + float(student.transport_fee or 0.0)
            + float(student.dress_fee or 0.0)
            + float(student.admission_fee or 0.0)
            + float(student.additional_charges or 0.0)
            + float(student.previous_year_debt or 0.0)
            - float(student.concession or 0.0),
        )
    else:
        _auto_calculate_student_fee(db, student, preserve_overrides=True)
    db.add(student)
    db.commit()
    db.refresh(student)
    ensure_student_folder(student.class_name, student.full_name, student.admission_no)
    background_tasks.add_task(sync_fee_sheet)
    return _serialize_student(student)


def _ensure_single_family_concession(db: Session, student: Student, new_concession: float) -> None:
    """Enforce that at most one sibling in a family group holds an annual profile concession."""
    if float(new_concession or 0.0) <= 0 or not student.family_group_id:
        return
    sib_with_concession = (
        db.query(Student)
        .filter(
            Student.family_group_id == student.family_group_id,
            Student.id != student.id,
            Student.concession > 0,
        )
        .first()
    )
    if sib_with_concession:
        raise HTTPException(
            status_code=400,
            detail=f"Concession is already applied on sibling {sib_with_concession.full_name}. Only one sibling in a family can have an annual concession.",
        )


def _ensure_single_family_pending_debt(db: Session, student: Student, new_pending: float) -> None:
    """Enforce that at most one sibling in a family group holds the shared previous_year_debt."""
    if float(new_pending or 0.0) <= 0 or not student.family_group_id:
        return
    sib_with_pending = (
        db.query(Student)
        .filter(
            Student.family_group_id == student.family_group_id,
            Student.id != student.id,
            Student.previous_year_debt > 0,
        )
        .first()
    )
    if sib_with_pending:
        raise HTTPException(
            status_code=400,
            detail=f"Pending fee (₹{int(sib_with_pending.previous_year_debt)}) is already recorded on sibling {sib_with_pending.full_name}. Edit it on {sib_with_pending.full_name}'s profile to avoid doubling.",
        )


@router.put("/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    payload: StudentUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    update_data = payload.model_dump(exclude_unset=True)
    if "documents" in update_data:
        docs = update_data.pop("documents")
        update_data["documents_json"] = json.dumps(docs or [])

    if "concession" in update_data:
        _ensure_single_family_concession(db, student, float(update_data["concession"] or 0.0))

    if "previous_year_debt" in update_data:
        _ensure_single_family_pending_debt(db, student, float(update_data["previous_year_debt"] or 0.0))

    new_adm = update_data.get("admission_no", student.admission_no)
    new_cls = update_data.get("class_name", student.class_name)
    new_roll = update_data.get("roll_no", student.roll_no)

    dup_adm = db.query(Student).filter(Student.admission_no == new_adm, Student.id != student_id).first()
    if dup_adm:
        raise HTTPException(status_code=400, detail=f"Duplicate Admission No '{new_adm}' already exists.")

    dup_roll = db.query(Student).filter(
        Student.class_name == new_cls,
        Student.roll_no == new_roll,
        Student.id != student_id,
    ).first()
    if dup_roll:
        raise HTTPException(status_code=400, detail=f"Duplicate Roll No '{new_roll}' already exists in {new_cls}.")

    old_cls, old_name, old_adm = student.class_name, student.full_name, student.admission_no
    for k, v in update_data.items():
        setattr(student, k, v)
    student.photo_url, student.documents_json = move_student_folder_and_urls(
        old_cls,
        old_name,
        old_adm,
        student.class_name,
        student.full_name,
        student.admission_no,
        student.photo_url or "",
        student.documents_json or "[]",
    )
    if "tuition_fee" in update_data or "annual_fee" in update_data:
        student.annual_fee = max(
            0.0,
            float(student.tuition_fee or 0.0)
            + float(student.transport_fee or 0.0)
            + float(student.dress_fee or 0.0)
            + float(student.admission_fee or 0.0)
            + float(student.additional_charges or 0.0)
            + float(student.previous_year_debt or 0.0)
            - float(student.concession or 0.0),
        )
    else:
        _auto_calculate_student_fee(db, student, preserve_overrides=True)

    # Sync updated contact numbers across linked siblings
    if student.family_group_id and any(f in update_data for f in ("phone", "father_phone", "mother_phone")):
        sib_updates: Dict[str, Any] = {}
        for f in ("phone", "father_phone", "mother_phone"):
            if f in update_data and (getattr(student, f) or "").strip():
                sib_updates[f] = getattr(student, f)
        if sib_updates:
            db.query(Student).filter(
                Student.family_group_id == student.family_group_id,
                Student.id != student.id,
            ).update(sib_updates)

    db.commit()
    db.refresh(student)
    background_tasks.add_task(sync_fee_sheet)
    return _serialize_student(student)


@router.delete("/{student_id}")
def delete_student(
    student_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    target = (student.class_name, student.full_name, student.admission_no)
    db.delete(student)
    db.commit()
    background_tasks.add_task(delete_student_folder, *target)
    background_tasks.add_task(sync_fee_sheet)
    return {"message": "Student record deleted"}


@router.post("/sync-storage")
def trigger_manual_storage_sync(
    background_tasks: BackgroundTasks,
    admin: User = Depends(get_current_active_admin),
):
    """Sync local Data/ folders immediately (<50ms) and run Google Drive + Sheets sync in background."""
    from app.core.storage import sync_local_storage, sync_all_storage
    local_res = sync_local_storage()
    background_tasks.add_task(sync_all_storage)
    background_tasks.add_task(sync_fee_sheet, True)
    return {
        "storage": {**local_res, "removed_gdrive_orphans": 0},
        "sheet": {"status": "queued"},
    }


@router.post("/sync-fee-sheet")
def trigger_fee_sheet_sync(admin: User = Depends(get_current_active_admin)):
    """Pull Total Fee edits from Google Sheets into Neon, then push authoritative fee ledger back."""
    return sync_fee_sheet(pull_sheet_totals=True)


@router.post("/import", response_model=ImportStudentsResponse)
async def import_students_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    filename = (file.filename or "").lower()
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    rows: List[List[str]] = []
    try:
        if filename.endswith(".csv"):
            text = raw.decode("utf-8-sig", errors="replace")
            reader = csv.reader(io.StringIO(text))
            rows = [r for r in reader if any(c.strip() for c in r)]
        elif filename.endswith(".xlsx"):
            rows = _parse_xlsx_rows(raw)
        else:
            raise HTTPException(
                status_code=400,
                detail="Unsupported file format. Please upload a .csv or .xlsx Excel file."
            )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(exc)}")

    if len(rows) < 2:
        raise HTTPException(status_code=400, detail="File must include a header row and at least one student row.")

    headers = rows[0]
    created = 0
    updated = 0
    skipped = 0
    errors: List[str] = []

    seen_adm = {r[0].strip().lower() for r in db.query(Student.admission_no).all() if r[0]}
    seen_class_roll = {
        (r[0].strip().lower(), r[1].strip().lower())
        for r in db.query(Student.class_name, Student.roll_no).all()
        if r[0] and r[1]
    }

    for row_num, values in enumerate(rows[1:], start=2):
        data = _map_row_dict(headers, values)
        full_name = data.get("full_name", "").strip()
        raw_class = data.get("class_name", "").strip()
        raw_sec = data.get("section", "").strip()
        if raw_sec.upper() == "A" and re.search(r"\s+[A-Za-z]+$", raw_class):
            raw_sec = ""
        class_name, parsed_sec, parsed_stream = parse_class_section_stream(
            raw_class, raw_sec, data.get("stream", "").strip()
        )

        if not full_name or not class_name:
            skipped += 1
            errors.append(f"Row {row_num}: Missing student name or class.")
            continue

        roll_no = data.get("roll_no", "").strip() or str(row_num - 1)
        adm_no = data.get("admission_no", "").strip() or f"NJ-{re.sub(r'[^A-Za-z0-9]', '', class_name).upper()}-{roll_no}"

        adm_key = adm_no.lower()
        roll_key = (class_name.lower(), roll_no.lower())

        if adm_key in seen_adm:
            skipped += 1
            errors.append(f"Row {row_num} ({full_name}): Duplicate Admission No '{adm_no}' — cannot import.")
            continue

        if roll_key in seen_class_roll:
            skipped += 1
            errors.append(f"Row {row_num} ({full_name}): Duplicate Roll No '{roll_no}' in {class_name} — cannot import.")
            continue

        seen_adm.add(adm_key)
        seen_class_roll.add(roll_key)

        try:
            concession_val = float(re.sub(r"[^\d.]", "", data.get("concession", "") or "0") or "0")
        except ValueError:
            concession_val = 0.0

        try:
            pending_fee_val = float(re.sub(r"[^\d.]", "", data.get("previous_year_debt", "") or "0") or "0")
        except ValueError:
            pending_fee_val = 0.0

        uses_tr_raw = data.get("uses_transport", "").strip().lower()
        vil_name = data.get("village_name", "").strip()
        uses_tr = uses_tr_raw in {"yes", "true", "1", "y"} or bool(vil_name)
        new_adm_raw = data.get("is_new_admission", "").strip().lower()
        is_new_adm = new_adm_raw in {"yes", "true", "1", "y"}

        student = Student(
            admission_no=adm_no,
            roll_no=roll_no,
            full_name=full_name,
            class_name=class_name,
            section=parsed_sec,
            stream=parsed_stream,
            father_name=data.get("father_name", ""),
            mother_name=data.get("mother_name", ""),
            phone=data.get("phone", ""),
            email=data.get("email", ""),
            address=data.get("address", ""),
            dob=data.get("dob", ""),
            gender=data.get("gender", ""),
            photo_url=data.get("photo_url", ""),
            uses_transport=uses_tr,
            village_name=vil_name,
            is_new_admission=is_new_adm,
            tuition_fee=0.0,
            transport_fee=0.0,
            admission_fee=0.0,
            previous_year_debt=pending_fee_val,
            concession=concession_val,
            annual_fee=max(0.0, pending_fee_val - concession_val),
            status=data.get("status") or "Active",
        )
        db.add(student)
        created += 1

    db.commit()
    from app.core.storage import sync_all_storage
    background_tasks.add_task(sync_all_storage)
    background_tasks.add_task(sync_fee_sheet)
    return {
        "created": created,
        "updated": updated,
        "skipped": skipped,
        "errors": errors[:15],
    }


@router.put("/{student_id}/fee-structure", response_model=StudentResponse)
def update_student_fee_structure(
    student_id: int,
    payload: FeeStructureUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    _ensure_single_family_concession(db, student, payload.concession)
    _ensure_single_family_pending_debt(db, student, payload.previous_year_debt)

    student.tuition_fee = payload.tuition_fee
    student.transport_fee = payload.transport_fee
    student.dress_fee = payload.dress_fee
    student.admission_fee = payload.admission_fee
    student.additional_charges = payload.additional_charges
    student.additional_charges_note = payload.additional_charges_note or ""
    student.previous_year_debt = payload.previous_year_debt
    student.concession = payload.concession
    student.concession_note = payload.concession_note or ""
    student.opening_paid = payload.opening_paid
    student.fee_status = payload.fee_status

    net_total = max(
        0.0,
        payload.tuition_fee
        + payload.transport_fee
        + payload.dress_fee
        + payload.admission_fee
        + payload.additional_charges
        + payload.previous_year_debt
        - payload.concession,
    )
    student.annual_fee = net_total

    db.commit()
    db.refresh(student)
    background_tasks.add_task(sync_fee_sheet)
    return _serialize_student(student)


@router.get("/{student_id}/fees", response_model=List[FeePaymentResponse])
def get_student_fees(
    student_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student.fee_payments


@router.post("/{student_id}/siblings/link", response_model=StudentResponse)
def link_sibling(
    student_id: int,
    payload: SiblingLinkRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    q = db.query(Student).filter(Student.id != student_id)
    if payload.admission_no:
        q = q.filter(Student.admission_no == payload.admission_no.strip())
    elif payload.class_name and payload.roll_no:
        q = q.filter(Student.class_name == payload.class_name, Student.roll_no == payload.roll_no.strip())
    else:
        raise HTTPException(status_code=400, detail="Provide Class & Roll No or Admission No of the sibling.")

    sibling = q.first()
    if not sibling:
        raise HTTPException(status_code=404, detail="Matching sibling student not found in database.")

    if float(student.concession or 0.0) > 0 and float(sibling.concession or 0.0) > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Both {student.full_name} and {sibling.full_name} already have an annual concession. Remove concession from one sibling before linking.",
        )

    group_id = student.family_group_id or sibling.family_group_id or f"FAM-{uuid.uuid4().hex[:8].upper()}"
    old_sib_group = sibling.family_group_id
    student.family_group_id = group_id
    sibling.family_group_id = group_id
    if old_sib_group and old_sib_group != group_id:
        db.query(Student).filter(Student.family_group_id == old_sib_group).update({"family_group_id": group_id})

    # Sync contact numbers across linked siblings
    members = db.query(Student).filter(Student.family_group_id == group_id).all()
    if student not in members:
        members.append(student)
    if sibling not in members:
        members.append(sibling)
    for field in ("phone", "father_phone", "mother_phone"):
        best_val = (getattr(student, field) or "").strip() or (getattr(sibling, field) or "").strip()
        if not best_val:
            for m in members:
                if (getattr(m, field) or "").strip():
                    best_val = (getattr(m, field) or "").strip()
                    break
        if best_val:
            for m in members:
                setattr(m, field, best_val)

    db.commit()
    db.refresh(student)
    background_tasks.add_task(sync_fee_sheet)
    return _serialize_student(student)


@router.delete("/{student_id}/siblings/{sibling_id}", response_model=StudentResponse)
def unlink_sibling(
    student_id: int,
    sibling_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    sibling = db.query(Student).filter(Student.id == sibling_id).first()
    if not student or not sibling:
        raise HTTPException(status_code=404, detail="Student not found")
    sibling.family_group_id = None
    db.commit()
    db.refresh(student)
    background_tasks.add_task(sync_fee_sheet)
    return _serialize_student(student)


def _next_receipt_number(db: Session) -> str:
    """Return the next sequential receipt number based on the most recent FeePayment."""
    recent = db.query(FeePayment.receipt_no).order_by(FeePayment.id.desc()).limit(50).all()
    candidate = "1"
    for (rno,) in recent:
        val = (rno or "").strip()
        if not val or re.search(r"-S\d+$", val):
            continue
        if re.match(r"^NJR-\d{8}-[0-9A-F]{4}$", val):
            continue
        m = re.match(r"^(.*?)(\d+)$", val)
        if m:
            prefix, digits = m.group(1), m.group(2)
            next_num = int(digits) + 1
            candidate = f"{prefix}{str(next_num).zfill(len(digits))}"
            break

    while db.query(FeePayment.id).filter(FeePayment.receipt_no == candidate).first():
        m = re.match(r"^(.*?)(\d+)$", candidate)
        if m:
            prefix, digits = m.group(1), m.group(2)
            candidate = f"{prefix}{str(int(digits) + 1).zfill(len(digits))}"
        else:
            candidate = f"{candidate}-1"
    return candidate


@router.post("/{student_id}/fees")
def record_fee_payment(
    student_id: int,
    payload: FeePaymentCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin),
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if payload.concession and payload.concession > 0:
        student.concession = float(student.concession or 0.0) + float(payload.concession)
        if payload.concession_note:
            existing_note = (student.concession_note or "").strip()
            new_note = payload.concession_note.strip()
            student.concession_note = f"{existing_note}; {new_note}" if existing_note else new_note
        student.annual_fee = max(
            0.0,
            float(student.tuition_fee or 0.0)
            + float(student.transport_fee or 0.0)
            + float(student.dress_fee or 0.0)
            + float(student.admission_fee or 0.0)
            + float(student.additional_charges or 0.0)
            + float(student.previous_year_debt or 0.0)
            - float(student.concession or 0.0),
        )
        db.flush()

    today_str = payload.payment_date or datetime.now().strftime("%Y-%m-%d")
    custom_receipt = (payload.receipt_no or "").strip()
    if custom_receipt:
        existing_receipt = db.query(FeePayment).filter(FeePayment.receipt_no == custom_receipt).first()
        if existing_receipt:
            raise HTTPException(status_code=400, detail=f"Receipt No '{custom_receipt}' already exists.")
        base_receipt_no = custom_receipt
    else:
        base_receipt_no = _next_receipt_number(db)
    collector = admin.full_name or admin.username

    siblings: List[Student] = []
    if payload.apply_to_family and student.family_group_id:
        siblings = (
            db.query(Student)
            .filter(Student.family_group_id == student.family_group_id, Student.id != student.id)
            .order_by(Student.class_name.asc(), Student.roll_no.asc())
            .all()
        )

    if not siblings:
        payment = FeePayment(
            receipt_no=base_receipt_no,
            student_id=student.id,
            amount_paid=payload.amount_paid,
            payment_mode=payload.payment_mode,
            fee_period=payload.fee_period,
            payment_date=today_str,
            remarks=payload.remarks or "",
            collected_by=collector,
        )
        db.add(payment)
        db.commit()
        db.expire_all()
        payment = db.query(FeePayment).filter(FeePayment.id == payment.id).first()
        student = db.query(Student).filter(Student.id == student_id).first()
        receipt_data = {
            "id": payment.id,
            "receipt_no": payment.receipt_no,
            "amount_paid": payment.amount_paid,
            "payment_mode": payment.payment_mode,
            "fee_period": payment.fee_period,
            "fee_upto": (payload.fee_upto or "").strip(),
            "collection_concession": float(payload.concession or 0.0),
            "collection_concession_note": (payload.concession_note or "").strip(),
            "payment_date": payment.payment_date,
            "remarks": payment.remarks or "",
            "collected_by": payment.collected_by or "",
        }
        student_data = _serialize_student(student)
        from app.core.storage import save_fee_receipt_to_storage
        background_tasks.add_task(save_fee_receipt_to_storage, receipt_data, student_data)
        background_tasks.add_task(sync_fee_sheet)
        return {
            "receipt": receipt_data,
            "student": student_data,
        }

    # Family auto-sync: allocate payment across student + all linked siblings
    family_members = [student] + siblings
    remaining = float(payload.amount_paid)
    allocations: List[tuple[Student, float]] = []

    for idx, member in enumerate(family_members):
        _, _, m_bal = _student_totals(member)
        if remaining <= 0:
            break
        if idx == len(family_members) - 1:
            alloc = remaining
        else:
            alloc = min(remaining, m_bal) if m_bal > 0 else 0.0
        if alloc > 0:
            allocations.append((member, alloc))
            remaining -= alloc

    if not allocations:
        allocations = [(student, float(payload.amount_paid))]

    primary_payment = None
    for idx, (member, alloc_amt) in enumerate(allocations):
        r_no = base_receipt_no if idx == 0 else f"{base_receipt_no}-S{idx + 1}"
        p = FeePayment(
            receipt_no=r_no,
            student_id=member.id,
            amount_paid=alloc_amt,
            payment_mode=payload.payment_mode,
            fee_period=f"{payload.fee_period} (Family Sync)",
            payment_date=today_str,
            remarks=payload.remarks or f"Combined Family Receipt {base_receipt_no}",
            collected_by=collector,
        )
        db.add(p)
        if idx == 0:
            primary_payment = p

    db.commit()
    db.expire_all()
    if primary_payment:
        primary_payment = db.query(FeePayment).filter(FeePayment.id == primary_payment.id).first()
    student = db.query(Student).filter(Student.id == student_id).first()
    receipt_data = {
        "id": primary_payment.id if primary_payment else 0,
        "receipt_no": base_receipt_no,
        "amount_paid": float(payload.amount_paid),
        "payment_mode": payload.payment_mode,
        "fee_period": f"{payload.fee_period} (Family Receipt)",
        "fee_upto": (payload.fee_upto or "").strip(),
        "collection_concession": float(payload.concession or 0.0),
        "collection_concession_note": (payload.concession_note or "").strip(),
        "payment_date": today_str,
        "remarks": payload.remarks or "",
        "collected_by": collector,
    }
    student_data = _serialize_student(student)
    from app.core.storage import save_fee_receipt_to_storage
    background_tasks.add_task(save_fee_receipt_to_storage, receipt_data, student_data)
    background_tasks.add_task(sync_fee_sheet)

    return {
        "receipt": receipt_data,
        "student": student_data,
    }
