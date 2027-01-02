import html
import json
import os
import re
import shutil
from datetime import datetime
from typing import Tuple
from app.core.config import settings
from app.core.gdrive import gdrive_enabled, ensure_gdrive_folder_path, move_gdrive_folder, delete_gdrive_folder, upload_bytes_to_gdrive

SCHOOL_SUBFOLDERS = (
    "school_management/director",
    "school_management/principal",
    "school_management/notices",
    "school_management/events",
    "school_management/gallery",
    "school_management/staff",
    "student_management",
    "fee_receipts",
)


def sanitize_segment(value: str, fallback: str = "general") -> str:
    """Sanitize a folder segment for safe cross-platform local & cloud (R2/B2) paths."""
    cleaned = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", (value or "").strip())
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" .")
    return cleaned or fallback


def build_folder_key(folder: str) -> str:
    parts = [sanitize_segment(p) for p in (folder or "").split("/") if p.strip()]
    return "/".join(parts)


def student_folder_key(class_name: str, full_name: str, admission_no: str) -> str:
    cls = sanitize_segment(class_name, "Unassigned")
    name = sanitize_segment(full_name, "Student")
    adm = sanitize_segment(admission_no, "Pending")
    return f"student_management/{cls}/{name}_{adm}"


def ensure_base_upload_folders(sync_gdrive: bool = False) -> None:
    """Pre-create organized School Management and Student Management directories locally (and optionally in Google Drive)."""
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    for sub in SCHOOL_SUBFOLDERS:
        os.makedirs(os.path.join(settings.UPLOAD_DIR, *sub.split("/")), exist_ok=True)
    if sync_gdrive and gdrive_enabled():
        try:
            for sub in SCHOOL_SUBFOLDERS:
                ensure_gdrive_folder_path(sub)
        except Exception:
            pass


def ensure_student_folder(class_name: str, full_name: str, admission_no: str, sync_gdrive: bool = True) -> str:
    """Create the student's folder inside student_management/<Class>/<Name>_<AdmNo>."""
    key = student_folder_key(class_name, full_name, admission_no)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, *key.split("/")), exist_ok=True)
    if sync_gdrive and gdrive_enabled():
        try:
            ensure_gdrive_folder_path(key)
        except Exception:
            pass
    return key


def move_student_folder_and_urls(
    old_class: str,
    old_name: str,
    old_adm: str,
    new_class: str,
    new_name: str,
    new_adm: str,
    photo_url: str,
    documents_json: str,
) -> Tuple[str, str]:
    """Move a student's local upload folder on class/identity change and rewrite saved URLs."""
    old_key = student_folder_key(old_class, old_name, old_adm)
    new_key = student_folder_key(new_class, new_name, new_adm)
    if old_key == new_key:
        ensure_student_folder(new_class, new_name, new_adm)
        return photo_url or "", documents_json or "[]"

    if gdrive_enabled():
        try:
            move_gdrive_folder(old_key, new_key)
        except Exception:
            pass

    old_dir = os.path.join(settings.UPLOAD_DIR, *old_key.split("/"))
    new_dir = os.path.join(settings.UPLOAD_DIR, *new_key.split("/"))
    os.makedirs(new_dir, exist_ok=True)

    if os.path.isdir(old_dir):
        for entry in os.listdir(old_dir):
            src = os.path.join(old_dir, entry)
            dst = os.path.join(new_dir, entry)
            if os.path.exists(src) and not os.path.exists(dst):
                shutil.move(src, dst)
        try:
            if not os.listdir(old_dir):
                os.rmdir(old_dir)
        except OSError:
            pass

    old_prefix = f"/uploads/{old_key}/"
    new_prefix = f"/uploads/{new_key}/"
    updated_photo = (photo_url or "").replace(old_prefix, new_prefix)

    try:
        docs = json.loads(documents_json or "[]")
        if isinstance(docs, list):
            for doc in docs:
                if isinstance(doc, dict) and isinstance(doc.get("url"), str):
                    doc["url"] = doc["url"].replace(old_prefix, new_prefix)
            updated_docs_json = json.dumps(docs)
        else:
            updated_docs_json = documents_json or "[]"
    except Exception:
        updated_docs_json = (documents_json or "[]").replace(old_prefix, new_prefix)

    return updated_photo, updated_docs_json


def delete_student_folder(class_name: str, full_name: str, admission_no: str) -> None:
    """Delete a student's local and Google Drive folders, and remove empty parent class folder."""
    key = student_folder_key(class_name, full_name, admission_no)
    student_dir = os.path.join(settings.UPLOAD_DIR, *key.split("/"))
    if os.path.isdir(student_dir):
        shutil.rmtree(student_dir, ignore_errors=True)
    class_dir = os.path.dirname(student_dir)
    if os.path.isdir(class_dir):
        try:
            if not os.listdir(class_dir):
                os.rmdir(class_dir)
        except OSError:
            pass
    if gdrive_enabled():
        try:
            delete_gdrive_folder(key, cleanup_empty_parent=True)
        except Exception:
            pass


def sync_local_storage() -> dict:
    """Fast (<50ms) local Data/ folder reconciliation against Neon student records."""
    from app.core.database import SessionLocal
    from app.models.student import Student

    ensure_base_upload_folders(sync_gdrive=False)
    db = SessionLocal()
    try:
        students = db.query(Student).all()
        expected_classes = set()
        expected_students_by_class: dict[str, set[str]] = {}
        for st in students:
            cls_seg = sanitize_segment(st.class_name, "Unassigned")
            stu_seg = f"{sanitize_segment(st.full_name, 'Student')}_{sanitize_segment(st.admission_no, 'Pending')}"
            expected_classes.add(cls_seg)
            expected_students_by_class.setdefault(cls_seg, set()).add(stu_seg)
            ensure_student_folder(st.class_name, st.full_name, st.admission_no, sync_gdrive=False)

        local_root = os.path.join(settings.UPLOAD_DIR, "student_management")
        removed_local = 0
        if len(students) > 0 and os.path.isdir(local_root):
            for cls_name in os.listdir(local_root):
                cls_path = os.path.join(local_root, cls_name)
                if not os.path.isdir(cls_path) or cls_name == "pending_verification":
                    continue
                if cls_name not in expected_classes:
                    shutil.rmtree(cls_path, ignore_errors=True)
                    removed_local += 1
                    continue
                valid_students = expected_students_by_class.get(cls_name, set())
                for stu_name in os.listdir(cls_path):
                    stu_path = os.path.join(cls_path, stu_name)
                    if os.path.isdir(stu_path) and stu_name not in valid_students:
                        shutil.rmtree(stu_path, ignore_errors=True)
                        removed_local += 1

        return {"students_synced": len(students), "removed_local_orphans": removed_local}
    finally:
        db.close()


def sync_all_storage() -> dict:
    """Reconcile Neon student records with both local Data/ and Google Drive folders (batch-listed)."""
    from app.core.database import SessionLocal
    from app.models.student import Student

    local_res = sync_local_storage()
    if not gdrive_enabled():
        return {**local_res, "removed_gdrive_orphans": 0}

    db = SessionLocal()
    try:
        students = db.query(Student).all()
        expected_students_by_class: dict[str, set[str]] = {}
        for st in students:
            cls_seg = sanitize_segment(st.class_name, "Unassigned")
            stu_seg = f"{sanitize_segment(st.full_name, 'Student')}_{sanitize_segment(st.admission_no, 'Pending')}"
            expected_students_by_class.setdefault(cls_seg, set()).add(stu_seg)
        expected_classes = set(expected_students_by_class.keys())

        removed_gdrive = 0
        try:
            from app.core.gdrive import _get_drive_service, _FOLDER_CACHE, FOLDER_MIME
            service = _get_drive_service()
            ensure_base_upload_folders(sync_gdrive=True)
            sm_id = ensure_gdrive_folder_path("student_management")

            # 1 API call to list all class folders in Drive
            cls_res = service.files().list(
                q=f"'{sm_id}' in parents and mimeType = '{FOLDER_MIME}' and trashed = false",
                fields="files(id, name)",
                pageSize=200,
            ).execute()
            drive_classes = {f["name"]: f["id"] for f in cls_res.get("files", [])}
            for cname, cid in drive_classes.items():
                _FOLDER_CACHE[(sm_id, cname)] = cid

            # Move orphaned class folders to Trash (only when DB has students)
            if len(students) > 0:
                for cname, cid in drive_classes.items():
                    if cname != "pending_verification" and cname not in expected_classes:
                        service.files().update(fileId=cid, body={"trashed": True}).execute()
                        _FOLDER_CACHE.pop((sm_id, cname), None)
                        removed_gdrive += 1

            # For each expected class, list its student folders in 1 API call
            for cls_seg, valid_students in expected_students_by_class.items():
                cls_id = drive_classes.get(cls_seg) or ensure_gdrive_folder_path(f"student_management/{cls_seg}")
                stu_res = service.files().list(
                    q=f"'{cls_id}' in parents and mimeType = '{FOLDER_MIME}' and trashed = false",
                    fields="files(id, name)",
                    pageSize=500,
                ).execute()
                drive_students = {f["name"]: f["id"] for f in stu_res.get("files", [])}
                for sname, sid in drive_students.items():
                    _FOLDER_CACHE[(cls_id, sname)] = sid

                # Trash orphaned student folders in Drive
                if len(students) > 0:
                    for sname, sid in drive_students.items():
                        if sname not in valid_students:
                            service.files().update(fileId=sid, body={"trashed": True}).execute()
                            _FOLDER_CACHE.pop((cls_id, sname), None)
                            removed_gdrive += 1

                # Create only missing student folders
                for sname in valid_students:
                    if sname not in drive_students:
                        ensure_gdrive_folder_path(f"student_management/{cls_seg}/{sname}")
        except Exception:
            pass

        return {**local_res, "removed_gdrive_orphans": removed_gdrive}
    finally:
        db.close()


def _receipt_month_folder(payment_date: str) -> str:
    try:
        dt = datetime.strptime((payment_date or "").strip()[:10], "%Y-%m-%d")
    except ValueError:
        dt = datetime.now()
    return f"{dt.strftime('%Y-%m')} ({dt.strftime('%b %Y')})"


def save_fee_receipt_to_storage(receipt: dict, student: dict) -> None:
    """Save a printable HTML fee receipt into local Data/fee_receipts/<month>/ and Google Drive."""
    receipt_no = str(receipt.get("receipt_no") or "RECEIPT")
    payment_date = str(receipt.get("payment_date") or datetime.now().strftime("%Y-%m-%d"))
    month_folder = _receipt_month_folder(payment_date)
    folder_key = f"fee_receipts/{month_folder}"

    stu_name = sanitize_segment(str(student.get("full_name") or "Student"), "Student")
    cls_name = sanitize_segment(str(student.get("class_name") or ""), "Class")
    safe_rno = sanitize_segment(receipt_no, "Receipt")
    filename = f"{safe_rno}_{stu_name}_{cls_name}.html"

    siblings = student.get("siblings") or []
    has_sibs = len(siblings) > 0
    total_fee = float(student.get("family_total_fee") if has_sibs else student.get("annual_fee") or 0.0)
    total_paid = float(student.get("family_total_paid") if has_sibs else student.get("total_paid") or 0.0)
    net_balance = float(student.get("family_balance_due") if has_sibs else student.get("balance_due") or 0.0)
    amt_paid = float(receipt.get("amount_paid") or 0.0)
    has_new_session = (
        float(student.get("tuition_fee") or 0.0) > 0
        or float(student.get("transport_fee") or 0.0) > 0
        or float(student.get("admission_fee") or 0.0) > 0
        or any(
            float(sb.get("tuition_fee") or 0.0) > 0
            or float(sb.get("transport_fee") or 0.0) > 0
            or float(sb.get("admission_fee") or 0.0) > 0
            for sb in siblings
        )
    )
    fee_upto = str(receipt.get("fee_upto") or "").strip() or ("Up to Mar 28" if has_new_session else "Up to Mar 27")
    upto_suffix = f" ({html.escape(fee_upto)})" if fee_upto else ""

    sib_html = ""
    if has_sibs:
        sib_names = ", ".join(
            f"{html.escape(str(sb.get('full_name', '')))} ({html.escape(str(sb.get('class_name', '')))})"
            for sb in siblings
        )
        sib_html = f"<tr><td>Linked Siblings</td><td>{sib_names}</td></tr>"

    doc_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Fee Receipt {html.escape(receipt_no)}</title>
  <style>
    body {{ font-family: Arial, sans-serif; color: #0f2537; margin: 28px; }}
    .card {{ max-width: 720px; margin: 0 auto; border: 2px solid #0f2537; border-radius: 12px; padding: 24px; }}
    .hdr {{ display: flex; justify-content: space-between; border-bottom: 2px solid #0f2537; padding-bottom: 12px; margin-bottom: 16px; }}
    .badge {{ background: #0f2537; color: #facc15; padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: bold; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 12px; }}
    td {{ padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }}
    td:first-child {{ color: #64748b; width: 42%; }}
    td:last-child {{ font-weight: bold; text-align: right; }}
    .paid {{ background: #ecfdf5; color: #065f46; }}
    .bal {{ background: #fffbeb; color: #b45309; }}
  </style>
</head>
<body>
  <div class="card">
    <div class="hdr">
      <div>
        <h2 style="margin:0;">Nav Jyoti Sr. Sec. School</h2>
        <div style="font-size:12px;color:#64748b;">Samalkha, Karnal, Haryana</div>
      </div>
      <div style="text-align:right;">
        <span class="badge">OFFICIAL FEE RECEIPT</span>
        <div style="font-weight:bold;margin-top:6px;">{html.escape(receipt_no)}</div>
        <div style="font-size:12px;color:#64748b;">Date: {html.escape(payment_date)}</div>
      </div>
    </div>
    <table>
      <tr><td>Student Name</td><td>{html.escape(str(student.get('full_name') or ''))}</td></tr>
      <tr><td>Class &amp; Section</td><td>{html.escape(str(student.get('class_name') or ''))} ({html.escape(str(student.get('section') or ''))})</td></tr>
      <tr><td>Roll No / Admission No</td><td>{html.escape(str(student.get('roll_no') or ''))} / {html.escape(str(student.get('admission_no') or ''))}</td></tr>
      <tr><td>Father's Name</td><td>{html.escape(str(student.get('father_name') or '—'))}</td></tr>
      {sib_html}
      <tr><td>Fee Period / Head</td><td>{html.escape(str(receipt.get('fee_period') or ''))}</td></tr>
      <tr><td>Payment Mode</td><td>{html.escape(str(receipt.get('payment_mode') or ''))}</td></tr>
      <tr><td>Total Payable Fee{upto_suffix}</td><td>&#8377;{total_fee:,.0f}</td></tr>
      <tr class="paid"><td>Amount Paid (This Receipt)</td><td>&#8377;{amt_paid:,.0f}</td></tr>
      <tr><td>Total Paid Till Date</td><td>&#8377;{total_paid:,.0f}</td></tr>
      <tr class="bal"><td>Net Balance Left{upto_suffix}</td><td>&#8377;{net_balance:,.0f}</td></tr>
      <tr><td>Remarks</td><td>{html.escape(str(receipt.get('remarks') or '—'))}</td></tr>
      <tr><td>Collected By</td><td>{html.escape(str(receipt.get('collected_by') or 'School Administrator'))}</td></tr>
    </table>
  </div>
</body>
</html>"""

    content_bytes = doc_html.encode("utf-8")
    try:
        local_dir = os.path.join(settings.UPLOAD_DIR, "fee_receipts", month_folder)
        os.makedirs(local_dir, exist_ok=True)
        with open(os.path.join(local_dir, filename), "wb") as f:
            f.write(content_bytes)
    except Exception:
        pass

    if gdrive_enabled():
        try:
            upload_bytes_to_gdrive(
                contents=content_bytes,
                filename=filename,
                mime_type="text/html",
                folder_path=folder_key,
                make_public=False,
            )
        except Exception:
            pass
