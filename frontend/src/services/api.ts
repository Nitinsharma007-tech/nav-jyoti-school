import type { 
  ContactEnquirySubmission, 
  AdmissionEnquirySubmission,
  Notice,
  SchoolEvent,
  GalleryItem,
  StaffMember,
  SchoolSettings
} from '../types';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

function getAuthHeaders(token?: string | null): Record<string, string> {
  const authToken = token || localStorage.getItem('admin_token');
  return {
    'Content-Type': 'application/json',
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
  };
}

// ================= AUTHENTICATION =================
export async function loginAdmin(username: string, password: string) {
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);

  const res = await fetch(`${API_BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString()
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Authentication failed. Please verify credentials.');
  }

  const data = await res.json();
  localStorage.setItem('admin_token', data.access_token);
  localStorage.setItem('admin_user', JSON.stringify(data.user));
  return data;
}

export async function getCurrentAdmin() {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Session invalid');
  return await res.json();
}

// ================= CONTACT ENQUIRIES =================
export async function submitContactEnquiry(data: ContactEnquirySubmission) {
  const res = await fetch(`${API_BASE}/enquiries/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to submit contact enquiry. Please try again.');
  }
  return await res.json();
}

export async function fetchContactEnquiries(token?: string, search?: string, status?: string) {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (status && status !== 'All') params.append('status', status);

  const res = await fetch(`${API_BASE}/enquiries/contact?${params.toString()}`, {
    headers: getAuthHeaders(token)
  });
  if (!res.ok) {
    // Return local backup if offline
    return JSON.parse(localStorage.getItem('nj_contact_enquiries') || '[]');
  }
  return await res.json();
}

export async function updateContactEnquiry(id: number, status?: string, internal_notes?: string) {
  const res = await fetch(`${API_BASE}/enquiries/contact/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status, internal_notes })
  });
  if (!res.ok) throw new Error('Failed to update enquiry status');
  return await res.json();
}

export async function deleteContactEnquiry(id: number) {
  const res = await fetch(`${API_BASE}/enquiries/contact/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete enquiry');
  return await res.json();
}

// ================= ADMISSION ENQUIRIES =================
export async function submitAdmissionEnquiry(data: AdmissionEnquirySubmission) {
  const res = await fetch(`${API_BASE}/enquiries/admission`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to submit admission enquiry. Please try again.');
  }
  return await res.json();
}

export async function fetchAdmissionEnquiries(token?: string, search?: string, status?: string) {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (status && status !== 'All') params.append('status', status);

  const res = await fetch(`${API_BASE}/enquiries/admission?${params.toString()}`, {
    headers: getAuthHeaders(token)
  });
  if (!res.ok) {
    return JSON.parse(localStorage.getItem('nj_admission_enquiries') || '[]');
  }
  return await res.json();
}

export async function updateAdmissionEnquiry(id: number, status?: string, internal_notes?: string) {
  const res = await fetch(`${API_BASE}/enquiries/admission/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status, internal_notes })
  });
  if (!res.ok) throw new Error('Failed to update admission enquiry');
  return await res.json();
}

export async function deleteAdmissionEnquiry(id: number) {
  const res = await fetch(`${API_BASE}/enquiries/admission/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete admission enquiry');
  return await res.json();
}

// ================= NOTICES =================
export async function fetchPublicNotices(): Promise<Notice[] | null> {
  try {
    const res = await fetch(`${API_BASE}/notices/public`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchAdminNotices(): Promise<Notice[]> {
  const res = await fetch(`${API_BASE}/notices/`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load notices');
  return await res.json();
}

export async function createNotice(data: Partial<Notice>) {
  const res = await fetch(`${API_BASE}/notices/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create notice');
  return await res.json();
}

export async function updateNotice(id: number | string, data: Partial<Notice>) {
  const res = await fetch(`${API_BASE}/notices/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update notice');
  return await res.json();
}

export async function deleteNotice(id: number | string) {
  const res = await fetch(`${API_BASE}/notices/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete notice');
  return await res.json();
}

// ================= EVENTS =================
export async function fetchPublicEvents(): Promise<SchoolEvent[] | null> {
  try {
    const res = await fetch(`${API_BASE}/events/public`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchAdminEvents(): Promise<SchoolEvent[]> {
  const res = await fetch(`${API_BASE}/events/`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load events');
  return await res.json();
}

export async function createEvent(data: Partial<SchoolEvent>) {
  const res = await fetch(`${API_BASE}/events/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create event');
  return await res.json();
}

export async function deleteEvent(id: number | string) {
  const res = await fetch(`${API_BASE}/events/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete event');
  return await res.json();
}

// ================= GALLERY =================
export async function fetchPublicGallery(category?: string): Promise<GalleryItem[] | null> {
  try {
    const url = category && category !== 'All' 
      ? `${API_BASE}/gallery/public?category=${encodeURIComponent(category)}`
      : `${API_BASE}/gallery/public`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchAdminGallery(): Promise<GalleryItem[]> {
  const res = await fetch(`${API_BASE}/gallery/`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load gallery items');
  return await res.json();
}

export async function createGalleryItem(data: Partial<GalleryItem>) {
  const res = await fetch(`${API_BASE}/gallery/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create gallery item');
  return await res.json();
}

export async function deleteGalleryItem(id: number | string) {
  const res = await fetch(`${API_BASE}/gallery/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete gallery item');
  return await res.json();
}

// ================= STAFF =================
export async function fetchPublicStaff(): Promise<StaffMember[] | null> {
  try {
    const res = await fetch(`${API_BASE}/staff/public`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchAdminStaff(): Promise<StaffMember[]> {
  const res = await fetch(`${API_BASE}/staff/`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load staff');
  return await res.json();
}

export async function createStaffMember(data: Partial<StaffMember>) {
  const res = await fetch(`${API_BASE}/staff/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to add faculty profile');
  return await res.json();
}

export async function deleteStaffMember(id: number | string) {
  const res = await fetch(`${API_BASE}/staff/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete staff member');
  return await res.json();
}

// ================= SETTINGS =================
export async function fetchPublicSettings(): Promise<SchoolSettings | null> {
  try {
    const res = await fetch(`${API_BASE}/settings/public`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchAdminSettings() {
  const res = await fetch(`${API_BASE}/settings/`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load settings');
  return await res.json();
}

export async function updateAdminSettings(settings: Record<string, string>) {
  const res = await fetch(`${API_BASE}/settings/`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ settings })
  });
  if (!res.ok) throw new Error('Failed to update website settings');
  return await res.json();
}

// ================= FILE UPLOAD =================
export function buildStudentUploadFolder(className?: string, fullName?: string, admissionNo?: string): string {
  const safe = (v?: string, fb = 'General') =>
    (v || '').trim().replace(/[<>:"/\\|?*\x00-\x1f]+/g, '_').replace(/\s+/g, ' ') || fb;
  return `student_management/${safe(className, 'Unassigned')}/${safe(fullName, 'Student')}_${safe(admissionNo, 'Pending')}`;
}

export interface StorageStatus {
  provider: string;
  used_bytes: number;
  limit_bytes: number;
  used_gb: number;
  limit_gb: number;
  percent_used: number;
  warning: boolean;
  limit_reached: boolean;
}

export async function fetchStorageStatus(): Promise<StorageStatus | null> {
  const res = await fetch(`${API_BASE}/upload/storage-status`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function uploadFile(file: File, folder?: string) {
  const formData = new FormData();
  formData.append('file', file);

  const query = folder ? `?folder=${encodeURIComponent(folder)}` : '';
  const res = await fetch(`${API_BASE}/upload/${query}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('admin_token')}`
    },
    body: formData
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'File upload failed');
  }

  return await res.json();
}

// ================= STUDENT & FEE MANAGEMENT =================
export interface StudentDocumentRecord {
  id: string;
  title: string;
  doc_type: string;
  url: string;
  file_name: string;
  uploaded_at: string;
}

export interface SiblingSummary {
  id: number;
  admission_no: string;
  roll_no: string;
  full_name: string;
  class_name: string;
  section: string;
  tuition_fee?: number;
  transport_fee?: number;
  dress_fee?: number;
  admission_fee?: number;
  additional_charges?: number;
  previous_year_debt?: number;
  concession?: number;
  annual_fee: number;
  total_paid: number;
  balance_due: number;
}

export type StudentSortOption = 'roll_asc' | 'roll_desc' | 'name_asc' | 'name_desc' | 'adm_asc' | 'adm_desc';

export function sortStudentList(list: StudentRecord[], sortBy: StudentSortOption): StudentRecord[] {
  const copy = [...list];
  const cmp = (a: string, b: string) =>
    (a || '').localeCompare(b || '', undefined, { numeric: true, sensitivity: 'base' });
  copy.sort((a, b) => {
    switch (sortBy) {
      case 'name_asc':
        return cmp(a.full_name, b.full_name);
      case 'name_desc':
        return cmp(b.full_name, a.full_name);
      case 'roll_desc':
        return cmp(b.roll_no, a.roll_no);
      case 'adm_asc':
        return cmp(a.admission_no, b.admission_no);
      case 'adm_desc':
        return cmp(b.admission_no, a.admission_no);
      case 'roll_asc':
      default:
        return cmp(a.roll_no, b.roll_no);
    }
  });
  return copy;
}

export function exportStudentsToExcel(list: StudentRecord[], classLabel = 'All'): void {
  const esc = (v: unknown) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  };

  const headers = [
    'Sr. No', 'Admission No', 'Roll No', 'Student Name', 'Class', 'Section',
    "Father's Name", "Mother's Name", 'DOB', 'Gender', 'Phone', 'Father Phone',
    'Aadhaar No', 'Address', 'Transport Village', 'Tuition Fee', 'Transport Fee',
    'Dress Fee', 'Admission Fee', 'Additional Charges', 'Previous Year Debt',
    'Concession', 'Total Fee', 'Total Paid', 'Balance Due', 'Status'
  ];

  const rowsHtml = list
    .map((s, idx) => {
      const cells = [
        idx + 1,
        s.admission_no,
        s.roll_no,
        s.full_name,
        s.class_name,
        s.section,
        s.father_name,
        s.mother_name,
        s.dob,
        s.gender,
        s.phone,
        s.father_phone || '',
        s.aadhaar_no || '',
        s.address,
        s.uses_transport ? (s.village_name || 'Yes') : 'No',
        s.tuition_fee ?? 0,
        s.transport_fee ?? 0,
        s.dress_fee ?? 0,
        s.admission_fee ?? 0,
        s.additional_charges ?? 0,
        s.previous_year_debt ?? 0,
        s.concession ?? 0,
        s.annual_fee ?? 0,
        s.total_paid ?? 0,
        s.balance_due ?? 0,
        s.status,
      ];
      return `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`;
    })
    .join('');

  const html = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8" /></head>
<body>
  <table border="1">
    <thead>
      <tr style="background:#0f2537;color:#ffffff;font-weight:bold;">
        ${headers.map((h) => `<th>${esc(h)}</th>`).join('')}
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeLabel = classLabel.replace(/[^a-zA-Z0-9_-]+/g, '_');
  a.href = url;
  a.download = `NavJyoti_${safeLabel}_Students.xls`;
  a.click();
  URL.revokeObjectURL(url);
}

export interface StudentRecord {
  id: number;
  admission_no: string;
  roll_no: string;
  full_name: string;
  class_name: string;
  section: string;
  father_name: string;
  mother_name: string;
  phone: string;
  email: string;
  address: string;
  dob: string;
  gender: string;
  aadhaar_no: string;
  father_phone: string;
  mother_phone: string;
  blood_group: string;
  category: string;
  previous_school: string;
  stream?: string;
  documents: StudentDocumentRecord[];
  photo_url: string;
  annual_fee: number;
  tuition_fee: number;
  transport_fee: number;
  dress_fee: number;
  admission_fee: number;
  additional_charges: number;
  additional_charges_note: string;
  previous_year_debt: number;
  concession: number;
  concession_note: string;
  opening_paid: number;
  fee_status: string;
  uses_transport: boolean;
  village_name: string;
  is_new_admission: boolean;
  status: string;
  total_paid: number;
  balance_due: number;
  family_total_fee?: number;
  family_total_paid?: number;
  family_balance_due?: number;
  siblings?: SiblingSummary[];
  fee_payments: FeePaymentRecord[];
}

export interface FeePaymentRecord {
  id: number;
  receipt_no: string;
  student_id: number;
  amount_paid: number;
  payment_mode: string;
  fee_period: string;
  fee_upto?: string;
  collection_concession?: number;
  collection_concession_note?: string;
  payment_date: string;
  remarks: string;
  collected_by: string;
}

export function getFeeUptoLabel(
  student?: Partial<Pick<StudentRecord, 'tuition_fee' | 'transport_fee' | 'admission_fee' | 'additional_charges' | 'siblings'>> | null
): string {
  if (!student) return 'Up to Mar 27';
  const selfHasNewSession =
    Number(student.tuition_fee || 0) > 0 ||
    Number(student.transport_fee || 0) > 0 ||
    Number(student.admission_fee || 0) > 0 ||
    Number(student.additional_charges || 0) > 0;
  const sibHasNewSession = (student.siblings || []).some(
    (sb) =>
      Number(sb.tuition_fee || 0) > 0 ||
      Number(sb.transport_fee || 0) > 0 ||
      Number(sb.admission_fee || 0) > 0 ||
      Number(sb.additional_charges || 0) > 0
  );
  return selfHasNewSession || sibHasNewSession ? 'Up to Mar 28' : 'Up to Mar 27';
}

export async function fetchStudents(params?: { class_name?: string; section?: string; stream?: string; search?: string }): Promise<StudentRecord[]> {
  const sp = new URLSearchParams();
  if (params?.class_name && params.class_name !== 'All') sp.append('class_name', params.class_name);
  if (params?.section && params.section !== 'All') sp.append('section', params.section);
  if (params?.stream && params.stream !== 'All') sp.append('stream', params.stream);
  if (params?.search) sp.append('search', params.search);
  const res = await fetch(`${API_BASE}/students/?${sp.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load students');
  return await res.json();
}

export interface ClassPillItem {
  key: string;
  label: string;
  class_name: string;
  section: string;
  stream: string;
  count: number;
}

export async function fetchStudentClasses(): Promise<{ total: number; classes: { class_name: string; count: number }[]; pills?: ClassPillItem[] }> {
  const res = await fetch(`${API_BASE}/students/classes`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load classes');
  return await res.json();
}

export async function lookupStudentsForFee(params: { class_name?: string; roll_no?: string; q?: string }): Promise<StudentRecord[]> {
  const sp = new URLSearchParams();
  if (params.class_name && params.class_name !== 'All') sp.append('class_name', params.class_name);
  if (params.roll_no) sp.append('roll_no', params.roll_no);
  if (params.q) sp.append('q', params.q);
  const res = await fetch(`${API_BASE}/students/lookup?${sp.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to lookup student');
  return await res.json();
}

export async function createStudent(data: Partial<StudentRecord>): Promise<StudentRecord> {
  const res = await fetch(`${API_BASE}/students/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to create student');
  }
  return await res.json();
}

export async function updateStudent(id: number, data: Partial<StudentRecord>): Promise<StudentRecord> {
  const res = await fetch(`${API_BASE}/students/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to update student');
  }
  return await res.json();
}

export async function deleteStudent(id: number) {
  const res = await fetch(`${API_BASE}/students/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete student');
  return await res.json();
}

export async function importStudentsFile(file: File): Promise<{ created: number; updated: number; skipped: number; errors: string[] }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/students/import`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to import students');
  }
  return await res.json();
}

export async function updateStudentFeeStructure(
  studentId: number,
  payload: {
    tuition_fee: number;
    transport_fee: number;
    dress_fee: number;
    admission_fee: number;
    additional_charges: number;
    additional_charges_note?: string;
    previous_year_debt: number;
    concession: number;
    concession_note?: string;
    opening_paid: number;
    fee_status: string;
  }
): Promise<StudentRecord> {
  const res = await fetch(`${API_BASE}/students/${studentId}/fee-structure`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to save fee structure');
  }
  return await res.json();
}

export async function recordStudentFeePayment(
  studentId: number,
  payload: {
    amount_paid: number;
    receipt_no?: string;
    payment_mode: string;
    fee_period: string;
    fee_upto?: string;
    payment_date?: string;
    remarks?: string;
    concession?: number;
    concession_note?: string;
    apply_to_family?: boolean;
  }
): Promise<{ receipt: FeePaymentRecord; student: StudentRecord }> {
  const res = await fetch(`${API_BASE}/students/${studentId}/fees`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to record fee payment');
  }
  return await res.json();
}

export async function fetchRecentFeePayments() {
  const res = await fetch(`${API_BASE}/students/fees/recent`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load recent fee payments');
  return await res.json();
}

export async function syncFeeSheetNow(): Promise<{
  local_path?: string;
  spreadsheet_url?: string;
  rows_synced?: number;
  updated_from_sheet?: number;
  gsheets_error?: string;
}> {
  const res = await fetch(`${API_BASE}/students/sync-fee-sheet`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to sync Google Sheet');
  }
  return await res.json();
}

export async function syncAllStorageNow(): Promise<{
  storage: { students_synced: number; removed_local_orphans: number; removed_gdrive_orphans: number };
  sheet: { rows_synced?: number; spreadsheet_url?: string; updated_from_sheet?: number; gsheets_error?: string };
}> {
  const res = await fetch(`${API_BASE}/students/sync-storage`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to sync Drive & folders');
  }
  return await res.json();
}

export interface FeeLedgerEntry {
  id: number;
  receipt_no: string;
  payment_date: string;
  student_id: number;
  admission_no: string;
  roll_no: string;
  student_name: string;
  class_name: string;
  section: string;
  father_name: string;
  fee_period: string;
  payment_mode: string;
  amount_paid: number;
  collected_by: string;
  remarks: string;
  student_details?: StudentRecord | null;
}

export interface FeeLedgerResponse {
  summary: {
    total_collected: number;
    total_receipts: number;
    cash_total: number;
    upi_total: number;
    bank_total: number;
  };
  entries: FeeLedgerEntry[];
}

export async function fetchFeeLedger(params: {
  start_date?: string;
  end_date?: string;
  month?: string;
  class_name?: string;
  payment_mode?: string;
}): Promise<FeeLedgerResponse> {
  const sp = new URLSearchParams();
  if (params.start_date) sp.append('start_date', params.start_date);
  if (params.end_date) sp.append('end_date', params.end_date);
  if (params.month) sp.append('month', params.month);
  if (params.class_name && params.class_name !== 'All') sp.append('class_name', params.class_name);
  if (params.payment_mode && params.payment_mode !== 'All') sp.append('payment_mode', params.payment_mode);

  const res = await fetch(`${API_BASE}/students/fees/ledger?${sp.toString()}`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load fee ledger');
  return await res.json();
}

export interface ClassFeeMasterItem {
  id?: number;
  class_name: string;
  monthly_fee: number;
  admission_charge: number;
  annual_months: number;
}

export interface TransportVillageItem {
  id: number;
  village_name: string;
  monthly_fee: number;
}

export async function fetchFeeMaster(): Promise<{ classes: ClassFeeMasterItem[]; villages: TransportVillageItem[] }> {
  const res = await fetch(`${API_BASE}/students/fee-master`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load fee structure master');
  return await res.json();
}

export async function saveClassFeeMaster(classes: ClassFeeMasterItem[], recalculateStudents = false) {
  const res = await fetch(`${API_BASE}/students/fee-master/classes`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ classes, recalculate_students: recalculateStudents })
  });
  if (!res.ok) throw new Error('Failed to save class fee structure');
  return await res.json();
}

export async function addTransportVillage(village_name: string, monthly_fee: number): Promise<TransportVillageItem> {
  const res = await fetch(`${API_BASE}/students/fee-master/villages`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ village_name, monthly_fee })
  });
  if (!res.ok) throw new Error('Failed to add village');
  return await res.json();
}

export async function deleteTransportVillage(id: number) {
  const res = await fetch(`${API_BASE}/students/fee-master/villages/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete village');
  return await res.json();
}

export async function bulkPromoteStudents(
  studentIds: number[],
  targetClass: string,
  carryForwardDebt = true
): Promise<{ promoted: number; target_class: string }> {
  const res = await fetch(`${API_BASE}/students/bulk-promote`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      student_ids: studentIds,
      target_class: targetClass,
      carry_forward_debt: carryForwardDebt
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to promote students');
  }
  return await res.json();
}

export async function applyNewSessionFees(
  studentIds: number[]
): Promise<{ applied: number; skipped_already_applied: number }> {
  const res = await fetch(`${API_BASE}/students/apply-session-fees`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ student_ids: studentIds }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to apply new session fees');
  }
  return await res.json();
}

export async function bulkDeleteStudents(studentIds: number[]): Promise<{ deleted: number }> {
  const res = await fetch(`${API_BASE}/students/bulk-delete`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ student_ids: studentIds })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to delete selected students');
  }
  return await res.json();
}

export async function extractStudentDocument(file: File): Promise<{
  filename: string;
  original_name: string;
  url: string;
  extracted: {
    full_name: string;
    father_name: string;
    mother_name: string;
    dob: string;
    aadhaar_no?: string;
    gender?: string;
  };
  raw_text_found: boolean;
}> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/students/extract-document`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to extract document');
  }
  return await res.json();
}

export async function extractStudentAadhaarFromDoc(studentId: number): Promise<StudentRecord> {
  const res = await fetch(`${API_BASE}/students/${studentId}/extract-aadhaar`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to extract Aadhaar details from document');
  }
  return await res.json();
}

export async function linkStudentSibling(
  studentId: number,
  payload: { class_name?: string; roll_no?: string; admission_no?: string }
): Promise<StudentRecord> {
  const res = await fetch(`${API_BASE}/students/${studentId}/siblings/link`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to link sibling');
  }
  return await res.json();
}

export async function unlinkStudentSibling(studentId: number, siblingId: number): Promise<StudentRecord> {
  const res = await fetch(`${API_BASE}/students/${studentId}/siblings/${siblingId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to unlink sibling');
  return await res.json();
}

export async function fetchWhatsAppAutoConfig(): Promise<{ configured: boolean; provider: string }> {
  const res = await fetch(`${API_BASE}/students/pending-notices/config`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) return { configured: false, provider: 'meta' };
  return await res.json();
}

export async function sendPendingNoticesAuto(
  studentIds: number[],
  template: string
): Promise<{
  sent: number;
  failed: number;
  skipped: number;
  sent_ids: number[];
  failed_details: { id: number; name: string; error: string }[];
  skipped_details: { id: number; name: string; reason: string }[];
}> {
  const res = await fetch(`${API_BASE}/students/pending-notices/send`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ student_ids: studentIds, template })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Backend WhatsApp auto-send failed');
  }
  return await res.json();
}
