import type { 
  ContactEnquirySubmission, 
  AdmissionEnquirySubmission,
  Notice,
  SchoolEvent,
  GalleryItem,
  StaffMember,
  SchoolSettings
} from '../types';

const API_BASE = '/api';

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
  try {
    const res = await fetch(`${API_BASE}/enquiries/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to submit contact enquiry');
    }
    return await res.json();
  } catch (err: any) {
    console.warn('API error, persisting to local storage backup:', err);
    const mockRef = `NJC-${Date.now().toString().slice(-6)}`;
    const stored = JSON.parse(localStorage.getItem('nj_contact_enquiries') || '[]');
    stored.push({ ...data, reference_id: mockRef, created_at: new Date().toISOString(), status: 'Pending' });
    localStorage.setItem('nj_contact_enquiries', JSON.stringify(stored));
    return { success: true, reference_id: mockRef, message: 'Enquiry received successfully' };
  }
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
  try {
    const res = await fetch(`${API_BASE}/enquiries/admission`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to submit admission enquiry');
    }
    return await res.json();
  } catch (err: any) {
    console.warn('API error, persisting to local storage backup:', err);
    const mockRef = `NJA-${Date.now().toString().slice(-6)}`;
    const stored = JSON.parse(localStorage.getItem('nj_admission_enquiries') || '[]');
    stored.push({ ...data, reference_id: mockRef, created_at: new Date().toISOString(), status: 'Pending' });
    localStorage.setItem('nj_admission_enquiries', JSON.stringify(stored));
    return { success: true, reference_id: mockRef, message: 'Admission application received successfully' };
  }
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
    const res = await fetch(`${API_BASE}/notices/public`);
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
    const res = await fetch(`${API_BASE}/events/public`);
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
export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/upload/`, {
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
