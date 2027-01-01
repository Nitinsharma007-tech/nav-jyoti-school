import csv
import os
import re
from datetime import datetime
from typing import Dict, List, Optional
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.core.gdrive import SCOPES, gdrive_enabled

CLASS_SORT_ORDER = [
    "Nursery", "LKG", "UKG",
    "Class I", "Class II", "Class III", "Class IV", "Class V",
    "Class VI", "Class VII", "Class VIII", "Class IX", "Class X",
    "Class XI", "Class XII", "Alumni",
]

MONTH_COLUMNS = [
    (4, "Apr"), (5, "May"), (6, "Jun"), (7, "Jul"),
    (8, "Aug"), (9, "Sep"), (10, "Oct"), (11, "Nov"),
    (12, "Dec"), (1, "Jan"), (2, "Feb"), (3, "Mar"),
]

SHEET_TITLE = "Fee Ledger"


def _natural_key(val: str):
    return [int(p) if p.isdigit() else p.lower() for p in re.split(r"(\d+)", val or "")]


def _class_rank(cls_name: str) -> tuple[int, str]:
    try:
        return (CLASS_SORT_ORDER.index(cls_name), cls_name)
    except ValueError:
        return (999, cls_name or "")


def _get_credentials() -> Credentials:
    creds = Credentials(
        token=None,
        refresh_token=settings.GDRIVE_REFRESH_TOKEN,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=settings.GDRIVE_CLIENT_ID,
        client_secret=settings.GDRIVE_CLIENT_SECRET,
    )
    if not creds.valid:
        creds.refresh(Request())
    return creds


def _parse_month(date_str: str) -> Optional[int]:
    raw = (date_str or "").strip()
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(raw[:10], fmt).month
        except ValueError:
            continue
    return None


def _get_or_create_spreadsheet_id(db, sheets_svc, drive_svc) -> str:
    from app.models.settings import WebsiteSetting

    if settings.GSHEETS_FEE_SPREADSHEET_ID:
        return settings.GSHEETS_FEE_SPREADSHEET_ID.strip()

    setting = db.query(WebsiteSetting).filter(WebsiteSetting.key == "gsheets_fee_spreadsheet_id").first()
    if setting and setting.value:
        return setting.value.strip()

    # Create a new Google Spreadsheet inside GDRIVE_ROOT_FOLDER_ID
    body = {
        "properties": {"title": "Nav Jyoti - Fee Ledger Backup"},
        "sheets": [{"properties": {"title": SHEET_TITLE, "gridProperties": {"frozenRowCount": 1}}}],
    }
    created = sheets_svc.spreadsheets().create(body=body, fields="spreadsheetId").execute()
    spreadsheet_id = created["spreadsheetId"]

    # Move it into GDRIVE_ROOT_FOLDER_ID so the user sees it in Nav Jyoti Data
    if settings.GDRIVE_ROOT_FOLDER_ID:
        try:
            file_meta = drive_svc.files().get(fileId=spreadsheet_id, fields="parents").execute()
            prev_parents = ",".join(file_meta.get("parents", []))
            drive_svc.files().update(
                fileId=spreadsheet_id,
                addParents=settings.GDRIVE_ROOT_FOLDER_ID,
                removeParents=prev_parents,
                fields="id",
            ).execute()
        except Exception:
            pass

    if setting:
        setting.value = spreadsheet_id
    else:
        db.add(WebsiteSetting(key="gsheets_fee_spreadsheet_id", value=spreadsheet_id))
    db.commit()
    return spreadsheet_id


def _build_fee_ledger_rows(db) -> tuple[List[List[object]], int]:
    from app.models.student import Student

    students: List[Student] = (
        db.query(Student)
        .options(selectinload(Student.fee_payments))
        .all()
    )
    students.sort(key=lambda s: (_class_rank(s.class_name), _natural_key(s.roll_no)))

    # Precompute family totals for linked siblings
    family_groups: Dict[str, List[Student]] = {}
    for st in students:
        if st.family_group_id:
            family_groups.setdefault(st.family_group_id, []).append(st)

    family_totals_map: Dict[str, tuple[float, float, float, float, float]] = {}
    for gid, members in family_groups.items():
        fam_fee = sum(float(m.annual_fee or 0.0) for m in members)
        fam_pending = sum(float(m.previous_year_debt or 0.0) for m in members)
        fam_session = sum(
            max(
                0.0,
                float(m.tuition_fee or 0.0)
                + float(m.transport_fee or 0.0)
                + float(m.dress_fee or 0.0)
                + float(m.admission_fee or 0.0)
                + float(m.additional_charges or 0.0)
                - float(m.concession or 0.0),
            )
            for m in members
        )
        fam_paid = sum(
            float(m.opening_paid or 0.0) + sum(float(p.amount_paid or 0.0) for p in (m.fee_payments or []))
            for m in members
        )
        family_totals_map[gid] = (fam_fee, fam_pending, fam_session, fam_paid, max(0.0, fam_fee - fam_paid))

    header = [
        "Class", "Section", "Roll No", "Admission No", "Student Name",
        "Father's Name", "Phone", "Total Fee (INR)",
        "Previous Pending Fee (INR)", "Current Session Fee (INR)",
        "Opening Paid (INR)",
        *[label for _, label in MONTH_COLUMNS],
        "Total Paid (INR)", "Net Balance Left (INR)", "Status",
    ]

    rows: List[List[object]] = [header]
    for st in students:
        month_totals: Dict[int, float] = {m: 0.0 for m, _ in MONTH_COLUMNS}
        receipts_paid = 0.0
        for p in (st.fee_payments or []):
            amt = float(p.amount_paid or 0.0)
            receipts_paid += amt
            m = _parse_month(p.payment_date)
            if m in month_totals:
                month_totals[m] += amt

        opening = float(st.opening_paid or 0.0)
        total_paid = opening + receipts_paid
        annual_fee = float(st.annual_fee or 0.0)
        pending_fee = float(st.previous_year_debt or 0.0)
        session_fee = max(
            0.0,
            float(st.tuition_fee or 0.0)
            + float(st.transport_fee or 0.0)
            + float(st.dress_fee or 0.0)
            + float(st.admission_fee or 0.0)
            + float(st.additional_charges or 0.0)
            - float(st.concession or 0.0),
        )
        balance_left = max(0.0, annual_fee - total_paid)

        if st.family_group_id and st.family_group_id in family_totals_map:
            display_total_fee, display_pending, display_session, display_total_paid, display_balance_left = family_totals_map[st.family_group_id]
        else:
            display_total_fee, display_pending, display_session, display_total_paid, display_balance_left = (
                annual_fee, pending_fee, session_fee, total_paid, balance_left
            )

        rows.append([
            st.class_name,
            st.section,
            st.roll_no,
            st.admission_no,
            st.full_name,
            st.father_name or "",
            st.phone or "",
            display_total_fee,
            display_pending,
            display_session,
            opening,
            *[month_totals[m] for m, _ in MONTH_COLUMNS],
            display_total_paid,
            display_balance_left,
            st.status or "Active",
        ])
    return rows, len(students)


def _write_local_fee_ledger(rows: List[List[object]]) -> str:
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    local_path = os.path.join(settings.UPLOAD_DIR, "NavJyoti_Fee_Ledger_Backup.csv")
    with open(local_path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerows(rows)
    return local_path


def _pull_total_fee_from_sheet(db, sheets_svc, spreadsheet_id: str) -> int:
    """Read ONLY 'Total Fee (INR)' (col H) from Google Sheets and update matching students in Neon."""
    from app.models.student import Student

    res = sheets_svc.spreadsheets().values().get(
        spreadsheetId=spreadsheet_id,
        range=f"'{SHEET_TITLE}'!A2:H",
    ).execute()
    sheet_rows = res.get("values", [])
    if not sheet_rows:
        return 0

    all_students: List[Student] = db.query(Student).all()
    by_adm = {s.admission_no.strip(): s for s in all_students if s.admission_no}
    by_cls_roll = {(s.class_name.strip(), s.roll_no.strip()): s for s in all_students}
    fam_fee_map: Dict[str, float] = {}
    for s in all_students:
        if s.family_group_id:
            fam_fee_map[s.family_group_id] = fam_fee_map.get(s.family_group_id, 0.0) + float(s.annual_fee or 0.0)

    updated = 0
    processed_families = set()
    for row in sheet_rows:
        if len(row) < 8:
            continue
        cls_val = str(row[0]).strip()
        roll_val = str(row[2]).strip()
        adm_val = str(row[3]).strip()
        raw_fee = str(row[7]).replace(",", "").replace("₹", "").strip()
        if not raw_fee:
            continue
        try:
            sheet_total_fee = float(raw_fee)
        except ValueError:
            continue
        if sheet_total_fee < 0:
            continue

        student = by_adm.get(adm_val) or by_cls_roll.get((cls_val, roll_val))
        if not student:
            continue

        if student.family_group_id and student.family_group_id in fam_fee_map:
            gid = student.family_group_id
            if gid in processed_families:
                continue
            current_fam_fee = fam_fee_map[gid]
            if abs(sheet_total_fee - current_fam_fee) > 0.01:
                delta = sheet_total_fee - current_fam_fee
                student.annual_fee = max(0.0, float(student.annual_fee or 0.0) + delta)
                fam_fee_map[gid] = sheet_total_fee
                processed_families.add(gid)
                updated += 1
        elif abs(sheet_total_fee - float(student.annual_fee or 0.0)) > 0.01:
            student.annual_fee = sheet_total_fee
            updated += 1

    if updated > 0:
        db.commit()
    return updated


def sync_fee_sheet(pull_sheet_totals: bool = False) -> dict:
    """Sync Total Fee from Google Sheets (when pull_sheet_totals=True) and push authoritative fee ledger to Sheets & local CSV."""
    from app.core.database import SessionLocal

    db = SessionLocal()
    try:
        if not gdrive_enabled():
            rows, student_count = _build_fee_ledger_rows(db)
            local_path = _write_local_fee_ledger(rows)
            return {"local_path": local_path, "rows_synced": student_count, "gsheets": "skipped"}

        try:
            creds = _get_credentials()
            sheets_svc = build("sheets", "v4", credentials=creds, cache_discovery=False)
            drive_svc = build("drive", "v3", credentials=creds, cache_discovery=False)

            spreadsheet_id = _get_or_create_spreadsheet_id(db, sheets_svc, drive_svc)

            updated_from_sheet = 0
            if pull_sheet_totals:
                updated_from_sheet = _pull_total_fee_from_sheet(db, sheets_svc, spreadsheet_id)

            rows, student_count = _build_fee_ledger_rows(db)
            local_path = _write_local_fee_ledger(rows)

            # Clear existing sheet contents and write fresh rows
            sheets_svc.spreadsheets().values().clear(
                spreadsheetId=spreadsheet_id,
                range=f"'{SHEET_TITLE}'!A:Z",
                body={},
            ).execute()

            sheets_svc.spreadsheets().values().update(
                spreadsheetId=spreadsheet_id,
                range=f"'{SHEET_TITLE}'!A1",
                valueInputOption="USER_ENTERED",
                body={"values": rows},
            ).execute()

            return {
                "local_path": local_path,
                "spreadsheet_id": spreadsheet_id,
                "spreadsheet_url": f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}",
                "rows_synced": student_count,
                "updated_from_sheet": updated_from_sheet,
            }
        except Exception as exc:
            rows, student_count = _build_fee_ledger_rows(db)
            local_path = _write_local_fee_ledger(rows)
            print(f"[Google Sheets Sync Skipped] Enable Google Sheets API & re-run auth_gdrive.py: {exc}")
            return {
                "local_path": local_path,
                "rows_synced": student_count,
                "gsheets_error": str(exc),
            }
    finally:
        db.close()
