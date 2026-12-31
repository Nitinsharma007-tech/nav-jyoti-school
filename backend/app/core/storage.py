import json
import os
import re
import shutil
from typing import Tuple
from app.core.config import settings

SCHOOL_SUBFOLDERS = (
    "school_management/director",
    "school_management/principal",
    "school_management/notices",
    "school_management/events",
    "school_management/gallery",
    "school_management/staff",
    "student_management",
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


def ensure_base_upload_folders() -> None:
    """Pre-create organized School Management and Student Management directories locally."""
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    for sub in SCHOOL_SUBFOLDERS:
        os.makedirs(os.path.join(settings.UPLOAD_DIR, *sub.split("/")), exist_ok=True)


def ensure_student_folder(class_name: str, full_name: str, admission_no: str) -> str:
    """Create the student's folder inside student_management/<Class>/<Name>_<AdmNo>."""
    key = student_folder_key(class_name, full_name, admission_no)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, *key.split("/")), exist_ok=True)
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
