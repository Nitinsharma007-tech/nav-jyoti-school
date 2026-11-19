import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, 
  Mail, 
  GraduationCap, 
  Bell, 
  Calendar, 
  Camera, 
  Settings, 
  LogOut, 
  ExternalLink,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  FileSpreadsheet,
  Trash2,
  Eye,
  Plus,
  Edit,
  Save,
  X,
  FileText,
  AlertCircle
} from 'lucide-react';
import { 
  fetchContactEnquiries,
  updateContactEnquiry,
  deleteContactEnquiry,
  fetchAdmissionEnquiries,
  updateAdmissionEnquiry,
  deleteAdmissionEnquiry,
  fetchAdminNotices,
  createNotice,
  deleteNotice,
  fetchAdminEvents,
  createEvent,
  deleteEvent,
  fetchAdminGallery,
  createGalleryItem,
  deleteGalleryItem,
  fetchAdminStaff,
  createStaffMember,
  deleteStaffMember,
  fetchAdminSettings,
  updateAdminSettings
} from '../../services/api';
import { defaultSettings } from '../../data/defaultData';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'admission' | 'contact' | 'notices' | 'events' | 'gallery' | 'staff' | 'settings'>('overview');
  
  // Data states
  const [contactEnquiries, setContactEnquiries] = useState<any[]>([]);
  const [admissionEnquiries, setAdmissionEnquiries] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [settingsData, setSettingsData] = useState<Record<string, string>>({});
  
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Search & filter states
  const [contactSearch, setContactSearch] = useState('');
  const [contactStatusFilter, setContactStatusFilter] = useState('All');
  const [admissionSearch, setAdmissionSearch] = useState('');
  const [admissionStatusFilter, setAdmissionStatusFilter] = useState('All');

  // Modal / Detail state
  const [viewAdmission, setViewAdmission] = useState<any | null>(null);
  const [viewContact, setViewContact] = useState<any | null>(null);
  const [newNoticeOpen, setNewNoticeOpen] = useState(false);
  const [newEventOpen, setNewEventOpen] = useState(false);
  const [newPhotoOpen, setNewPhotoOpen] = useState(false);
  const [newStaffOpen, setNewStaffOpen] = useState(false);

  // Forms states
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    category: 'General',
    published_date: new Date().toISOString().split('T')[0],
    is_pinned: false,
    attachment_name: ''
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    date: '',
    time: '10:00 AM',
    location: 'School Main Campus',
    category: 'Celebration',
    image_url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
    is_upcoming: true
  });

  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'Campus',
    image_url: '',
    caption: ''
  });

  const [staffForm, setStaffForm] = useState({
    name: '',
    designation: '',
    department: 'Languages Department',
    qualification: 'M.A., B.Ed.',
    experience: '8+ Years',
    photo_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    bio: ''
  });

  // Check auth and load data
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    loadAllData();
  }, [navigate]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [cData, aData, nData, eData, gData, sData, setts] = await Promise.allSettled([
        fetchContactEnquiries(),
        fetchAdmissionEnquiries(),
        fetchAdminNotices(),
        fetchAdminEvents(),
        fetchAdminGallery(),
        fetchAdminStaff(),
        fetchAdminSettings()
      ]);

      if (cData.status === 'fulfilled') setContactEnquiries(cData.value || []);
      if (aData.status === 'fulfilled') setAdmissionEnquiries(aData.value || []);
      if (nData.status === 'fulfilled') setNotices(nData.value || []);
      if (eData.status === 'fulfilled') setEvents(eData.value || []);
      if (gData.status === 'fulfilled') setGallery(gData.value || []);
      if (sData.status === 'fulfilled') setStaff(sData.value || []);
      if (setts.status === 'fulfilled') setSettingsData(setts.value || {});
    } catch (err) {
      console.error('Error loading admin records:', err);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin/login');
  };

  // CSV Export utility
  const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) {
      showNotification('error', 'No records found to export.');
      return;
    }
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).map(val => `"${val ?? ''}"`).join(','));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Actions for Notices
  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createNotice(noticeForm as any);
      showNotification('success', 'Official notice posted successfully!');
      setNewNoticeOpen(false);
      setNoticeForm({
        title: '',
        content: '',
        category: 'General',
        published_date: new Date().toISOString().split('T')[0],
        is_pinned: false,
        attachment_name: ''
      });
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to create notice');
    }
  };

  const handleDeleteNotice = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    try {
      await deleteNotice(id);
      showNotification('success', 'Notice deleted successfully');
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to delete notice');
    }
  };

  // Actions for Events
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createEvent(eventForm as any);
      showNotification('success', 'School event published successfully!');
      setNewEventOpen(false);
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to create event');
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(id);
      showNotification('success', 'Event deleted successfully');
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to delete event');
    }
  };

  // Actions for Gallery
  const handleCreatePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.image_url) {
      showNotification('error', 'Please provide a valid image URL');
      return;
    }
    try {
      await createGalleryItem(photoForm as any);
      showNotification('success', 'Photograph added to campus gallery!');
      setNewPhotoOpen(false);
      setPhotoForm({ title: '', category: 'Campus', image_url: '', caption: '' });
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to upload photo');
    }
  };

  const handleDeletePhoto = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this gallery photo?')) return;
    try {
      await deleteGalleryItem(id);
      showNotification('success', 'Photo removed successfully');
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to delete image');
    }
  };

  // Actions for Staff
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createStaffMember(staffForm);
      showNotification('success', 'Faculty profile saved successfully!');
      setNewStaffOpen(false);
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to save staff member');
    }
  };

  const handleDeleteStaff = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this faculty member?')) return;
    try {
      await deleteStaffMember(id);
      showNotification('success', 'Staff profile deleted');
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to delete staff member');
    }
  };

  // Actions for Enquiries Status Update
  const handleUpdateAdmissionStatus = async (id: number, status: string, notes?: string) => {
    try {
      await updateAdmissionEnquiry(id, status, notes);
      showNotification('success', `Application status updated to '${status}'`);
      if (viewAdmission && viewAdmission.id === id) {
        setViewAdmission({ ...viewAdmission, status, internal_notes: notes });
      }
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to update application');
    }
  };

  const handleDeleteAdmission = async (id: number) => {
    if (!window.confirm('Permanently delete this admission record?')) return;
    try {
      await deleteAdmissionEnquiry(id);
      showNotification('success', 'Admission enquiry deleted');
      setViewAdmission(null);
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to delete record');
    }
  };

  const handleUpdateContactStatus = async (id: number, status: string, notes?: string) => {
    try {
      await updateContactEnquiry(id, status, notes);
      showNotification('success', `Message status updated to '${status}'`);
      if (viewContact && viewContact.id === id) {
        setViewContact({ ...viewContact, status, internal_notes: notes });
      }
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to update message status');
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!window.confirm('Permanently delete this contact message?')) return;
    try {
      await deleteContactEnquiry(id);
      showNotification('success', 'Contact message deleted');
      setViewContact(null);
      loadAllData();
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to delete message');
    }
  };

  // Actions for Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAdminSettings(settingsData);
      showNotification('success', 'Website settings updated successfully!');
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to save settings');
    }
  };

  // Filtered Enquiries
  const filteredAdmissions = admissionEnquiries.filter((a) => {
    const matchStatus = admissionStatusFilter === 'All' || a.status === admissionStatusFilter;
    const s = admissionSearch.toLowerCase();
    const matchSearch = !s || 
      (a.student_name && a.student_name.toLowerCase().includes(s)) ||
      (a.parent_name && a.parent_name.toLowerCase().includes(s)) ||
      (a.reference_id && a.reference_id.toLowerCase().includes(s)) ||
      (a.phone && a.phone.includes(s));
    return matchStatus && matchSearch;
  });

  const filteredContacts = contactEnquiries.filter((c) => {
    const matchStatus = contactStatusFilter === 'All' || c.status === contactStatusFilter;
    const s = contactSearch.toLowerCase();
    const matchSearch = !s ||
      (c.name && c.name.toLowerCase().includes(s)) ||
      (c.reference_id && c.reference_id.toLowerCase().includes(s)) ||
      (c.email && c.email.toLowerCase().includes(s)) ||
      (c.phone && c.phone.includes(s));
    return matchStatus && matchSearch;
  });

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      
      {/* Top Admin Header */}
      <header className="bg-school-navy text-white px-6 py-4 shadow-md flex justify-between items-center border-b-2 border-school-gold sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-white p-0.5 overflow-hidden border-2 border-school-gold flex-shrink-0 shadow-xs">
            <img src="/logo.png" alt="Nav Jyoti Official Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-base sm:text-lg leading-tight text-white">
              Nav Jyoti Sr. Sec. School
            </h1>
            <p className="text-[11px] text-school-gold uppercase tracking-wider font-semibold">
              Administrative Command Center • Samalkha, Karnal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <Link
            to="/"
            target="_blank"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/20"
          >
            <span>Live School Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-600/80 hover:bg-rose-600 text-white font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Floating Notification Alert */}
      {feedback && (
        <div className="fixed top-20 right-6 z-50 animate-in slide-in-from-top duration-300">
          <div className={`p-4 rounded-xl shadow-xl border flex items-center gap-3 text-xs sm:text-sm font-medium ${
            feedback.type === 'success' 
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}>
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4 space-y-1.5 flex-shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'overview' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4 text-school-gold" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('admission')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'admission' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-4 h-4 text-school-gold" />
              <span>Admissions</span>
            </div>
            <span className="bg-school-gold text-school-navy px-2 py-0.5 rounded-full text-[10px] font-bold">
              {admissionEnquiries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('contact')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'contact' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-school-gold" />
              <span>Contact Messages</span>
            </div>
            <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
              {contactEnquiries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('notices')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'notices' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-school-gold" />
              <span>Notices & Circulars</span>
            </div>
            <span className="text-[11px] font-bold text-slate-400">{notices.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'events' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-school-gold" />
              <span>Events & Activities</span>
            </div>
            <span className="text-[11px] font-bold text-slate-400">{events.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'gallery' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <Camera className="w-4 h-4 text-school-gold" />
              <span>Campus Gallery</span>
            </div>
            <span className="text-[11px] font-bold text-slate-400">{gallery.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('staff')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'staff' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-school-gold" />
              <span>Staff Management</span>
            </div>
            <span className="text-[11px] font-bold text-slate-400">{staff.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'settings' ? 'bg-school-navy text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4 text-school-gold" />
            <span>School Settings</span>
          </button>

          <div className="pt-6 mt-6 border-t border-slate-200">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-500">
              <p className="font-bold text-school-navy">Connected Database:</p>
              <p className="text-emerald-700 font-medium">PostgreSQL / SQLite Live</p>
              <p className="mt-1">Admin: <code className="text-school-navy">admin</code></p>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">
                    Executive Overview
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Real-time operational indicators for Nav Jyoti Sr. Sec. School.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={loadAllData}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    Refresh Records
                  </button>
                </div>
              </div>

              {/* 4 Summary Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div 
                  onClick={() => setActiveTab('admission')}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-card transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Admission Enquiries</span>
                    <p className="text-3xl font-bold text-school-navy mt-1">{admissionEnquiries.length}</p>
                    <span className="text-[11px] text-emerald-600 font-semibold">Session 2026-27 Active</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-school-gold-dark flex items-center justify-center">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab('contact')}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-card transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Messages</span>
                    <p className="text-3xl font-bold text-school-navy mt-1">{contactEnquiries.length}</p>
                    <span className="text-[11px] text-school-blue font-semibold">Incoming Communications</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-school-blue flex items-center justify-center">
                    <Mail className="w-6 h-6" />
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab('notices')}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-card transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Published Circulars</span>
                    <p className="text-3xl font-bold text-school-navy mt-1">{notices.length}</p>
                    <span className="text-[11px] text-emerald-600 font-semibold">Online Circulars</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Bell className="w-6 h-6" />
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab('gallery')}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-card transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gallery Photographs</span>
                    <p className="text-3xl font-bold text-school-navy mt-1">{gallery.length}</p>
                    <span className="text-[11px] text-slate-500 font-semibold">Approved Photos</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Recent Enquiries Two-column overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Recent Admissions */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-4">
                      <h3 className="font-serif font-bold text-lg text-school-navy">Recent Admission Applications</h3>
                      <button
                        onClick={() => setActiveTab('admission')}
                        className="text-xs text-school-blue font-semibold hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    {admissionEnquiries.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {admissionEnquiries.slice(0, 4).map((enq, idx) => (
                          <div key={idx} className="py-3 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-bold text-school-navy">{enq.student_name}</p>
                              <p className="text-slate-500 text-[11px]">Class: {enq.class_applying_for} • Parent: {enq.parent_name}</p>
                            </div>
                            <div className="text-right">
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                {enq.status || 'Pending'}
                              </span>
                              <p className="font-mono text-[10px] text-slate-400 mt-0.5">{enq.reference_id}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 py-6 text-center">No admission applications received yet.</p>
                    )}
                  </div>
                </div>

                {/* Recent Contact Messages */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-4">
                      <h3 className="font-serif font-bold text-lg text-school-navy">Recent Contact Messages</h3>
                      <button
                        onClick={() => setActiveTab('contact')}
                        className="text-xs text-school-blue font-semibold hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    {contactEnquiries.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {contactEnquiries.slice(0, 4).map((enq, idx) => (
                          <div key={idx} className="py-3 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-bold text-school-navy">{enq.name}</p>
                              <p className="text-slate-500 text-[11px] truncate max-w-xs">{enq.subject}: {enq.message}</p>
                            </div>
                            <div className="text-right">
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-school-blue border border-blue-200">
                                {enq.status || 'Pending'}
                              </span>
                              <p className="font-mono text-[10px] text-slate-400 mt-0.5">{enq.reference_id}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 py-6 text-center">No contact enquiries received yet.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: ADMISSION ENQUIRIES */}
          {activeTab === 'admission' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-school-navy">Admission Enquiries Management</h2>
                  <p className="text-xs text-slate-500">Track and review student applications, update status, and add internal notes.</p>
                </div>

                <button
                  onClick={() => exportToCSV(filteredAdmissions, 'NavJyoti_Admissions')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Export to CSV</span>
                </button>
              </div>

              {/* Filters */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={admissionSearch}
                    onChange={(e) => setAdmissionSearch(e.target.value)}
                    placeholder="Search by student name, parent name, phone, or reference..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-school-blue"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={admissionStatusFilter}
                    onChange={(e) => setAdmissionStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none bg-white"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Interview Scheduled">Interview Scheduled</option>
                    <option value="Approved">Approved</option>
                    <option value="Waitlisted">Waitlisted</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-4">Reference</th>
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Class</th>
                      <th className="p-4">Parent Details</th>
                      <th className="p-4">DOB</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAdmissions.map((enq) => (
                      <tr key={enq.id || enq.reference_id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-mono font-bold text-school-blue">{enq.reference_id}</td>
                        <td className="p-4 font-bold text-school-navy">{enq.student_name}</td>
                        <td className="p-4"><span className="bg-blue-50 text-school-blue px-2 py-0.5 rounded font-medium">{enq.class_applying_for}</span></td>
                        <td className="p-4">
                          <p className="font-medium text-slate-700">{enq.parent_name}</p>
                          <p className="text-slate-400">{enq.phone} • {enq.email}</p>
                        </td>
                        <td className="p-4 text-slate-600">{enq.dob}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded font-semibold text-[11px] border ${
                            enq.status === 'Approved' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            enq.status === 'Interview Scheduled' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                            'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {enq.status || 'Pending'}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => setViewAdmission(enq)}
                            className="px-2.5 py-1 bg-school-navy hover:bg-school-blue text-white rounded font-medium transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CONTACT MESSAGES */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-school-navy">Contact & Visitor Enquiries</h2>
                  <p className="text-xs text-slate-500">Messages received through the official contact forms.</p>
                </div>

                <button
                  onClick={() => exportToCSV(filteredContacts, 'NavJyoti_Contact_Messages')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Export to CSV</span>
                </button>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-4">Ref</th>
                      <th className="p-4">Visitor Name</th>
                      <th className="p-4">Subject</th>
                      <th className="p-4">Message</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredContacts.map((enq) => (
                      <tr key={enq.id || enq.reference_id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-mono font-bold text-school-blue">{enq.reference_id}</td>
                        <td className="p-4 font-bold text-school-navy">{enq.name}</td>
                        <td className="p-4 font-medium text-slate-700">{enq.subject}</td>
                        <td className="p-4 text-slate-600 max-w-xs truncate">{enq.message}</td>
                        <td className="p-4 text-slate-500">{enq.phone}<br/>{enq.email}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                            {enq.status || 'Received'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => setViewContact(enq)}
                            className="px-2.5 py-1 bg-school-navy hover:bg-school-blue text-white rounded font-medium transition-colors cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: NOTICES */}
          {activeTab === 'notices' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-school-navy">School Notices & Circulars</h2>
                  <p className="text-xs text-slate-500">Publish, schedule, edit, or archive official notices on the school website.</p>
                </div>

                <button
                  onClick={() => setNewNoticeOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4 text-school-gold" />
                  <span>Post New Notice</span>
                </button>
              </div>

              {/* Notices List */}
              <div className="space-y-4">
                {notices.map((n) => (
                  <div key={n.id} className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-50 text-school-blue">
                          {n.category}
                        </span>
                        <span className="text-xs text-slate-400">{n.published_date}</span>
                        {n.is_pinned && <span className="text-xs text-rose-600 font-medium">• Pinned</span>}
                      </div>
                      <h4 className="font-serif font-bold text-base text-school-navy">{n.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-1">{n.content}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleDeleteNotice(n.id)}
                        className="p-1.5 rounded text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Notice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: EVENTS */}
          {activeTab === 'events' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-school-navy">Campus Events Management</h2>
                  <p className="text-xs text-slate-500">Schedule celebrations, sports tournaments, and academic exhibitions.</p>
                </div>

                <button
                  onClick={() => setNewEventOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4 text-school-gold" />
                  <span>Create Event</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.map((evt) => (
                  <div key={evt.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between">
                    <div className="h-40 overflow-hidden bg-slate-100 relative">
                      <img src={evt.image_url} alt={evt.title} className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 bg-school-navy text-school-gold px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                        {evt.category}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-xs text-school-blue font-bold">{evt.date}</span>
                        <h4 className="font-serif font-bold text-base text-school-navy mt-1">{evt.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{evt.description}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                        <span className="text-xs text-slate-400">{evt.location}</span>
                        <button
                          onClick={() => handleDeleteEvent(evt.id)}
                          className="text-xs text-rose-600 hover:underline font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-school-navy">Campus Gallery Management</h2>
                  <p className="text-xs text-slate-500">Add or manage school-approved photographs across campus categories.</p>
                </div>

                <button
                  onClick={() => setNewPhotoOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4 text-school-gold" />
                  <span>Add Photograph</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map((img) => (
                  <div key={img.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden relative group">
                    <img src={img.image_url} alt={img.title} className="w-full h-36 object-cover" />
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold text-school-gold-dark uppercase">{img.category}</span>
                      <p className="font-medium text-xs text-school-navy truncate">{img.title}</p>
                    </div>
                    <button
                      onClick={() => handleDeletePhoto(img.id)}
                      className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: STAFF */}
          {activeTab === 'staff' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-school-navy">Faculty & Staff Management</h2>
                  <p className="text-xs text-slate-500">Manage teaching faculty credentials, designations, and department assignments.</p>
                </div>

                <button
                  onClick={() => setNewStaffOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4 text-school-gold" />
                  <span>Add Faculty Member</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {staff.map((st) => (
                  <div key={st.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-4">
                    <img src={st.photo_url} alt={st.name} className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-serif font-bold text-base text-school-navy">{st.name}</h4>
                      <p className="text-xs font-semibold text-school-blue">{st.designation}</p>
                      <p className="text-[11px] text-slate-500">{st.department}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{st.qualification}</p>

                      <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                        <button
                          onClick={() => handleDeleteStaff(st.id)}
                          className="text-xs text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-school-navy">Website & Institutional Settings</h2>
                <p className="text-xs text-slate-500">Configure official school details, contact coordinates, and leadership information.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Official School Name</label>
                    <input
                      type="text"
                      value={settingsData.school_name ?? defaultSettings.school_name}
                      onChange={(e) => setSettingsData({ ...settingsData, school_name: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Official School Email</label>
                    <input
                      type="email"
                      value={settingsData.email ?? defaultSettings.email}
                      onChange={(e) => setSettingsData({ ...settingsData, email: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Location</label>
                    <input
                      type="text"
                      value={settingsData.location ?? defaultSettings.location}
                      onChange={(e) => setSettingsData({ ...settingsData, location: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Academic Session</label>
                    <input
                      type="text"
                      value={settingsData.academic_year ?? defaultSettings.academic_year}
                      onChange={(e) => setSettingsData({ ...settingsData, academic_year: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Director's Name</label>
                    <input
                      type="text"
                      value={settingsData.director_name ?? 'Mr. Pawan Kumar'}
                      onChange={(e) => setSettingsData({ ...settingsData, director_name: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Principal's Name</label>
                    <input
                      type="text"
                      value={settingsData.principal_name ?? 'Mrs. Sulekha Sharma'}
                      onChange={(e) => setSettingsData({ ...settingsData, principal_name: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">Campus Address</label>
                  <textarea
                    rows={2}
                    value={settingsData.address ?? defaultSettings.address}
                    onChange={(e) => setSettingsData({ ...settingsData, address: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-school-blue"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-md"
                  >
                    <Save className="w-4 h-4 text-school-gold" />
                    <span>Save Website Settings</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* MODAL 1: ADMISSION DETAIL & STATUS REVIEW */}
      {viewAdmission && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono font-bold text-school-blue bg-blue-50 px-2 py-0.5 rounded">
                  Ref: {viewAdmission.reference_id}
                </span>
                <h3 className="font-serif font-bold text-xl text-school-navy mt-1">
                  {viewAdmission.student_name}
                </h3>
                <p className="text-xs text-slate-500">Applying for {viewAdmission.class_applying_for}</p>
              </div>
              <button onClick={() => setViewAdmission(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Parent Name</span>
                <span className="font-bold text-slate-700">{viewAdmission.parent_name}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Student DOB</span>
                <span className="font-bold text-slate-700">{viewAdmission.dob}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Phone Number</span>
                <span className="font-bold text-slate-700">{viewAdmission.phone}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Email Address</span>
                <span className="font-bold text-slate-700 break-all">{viewAdmission.email}</span>
              </div>
            </div>

            {viewAdmission.previous_school && (
              <div className="p-3 bg-slate-50 rounded-lg text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Previous School</span>
                <span className="text-slate-700">{viewAdmission.previous_school}</span>
              </div>
            )}

            {viewAdmission.message && (
              <div className="p-3 bg-slate-50 rounded-lg text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Parent Note / Requirements</span>
                <span className="text-slate-700">{viewAdmission.message}</span>
              </div>
            )}

            {/* Status Update Options */}
            <div className="pt-3 border-t border-slate-200">
              <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-2">
                Update Application Status
              </label>
              <div className="flex flex-wrap gap-2">
                {['Pending', 'Under Review', 'Interview Scheduled', 'Approved', 'Waitlisted'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleUpdateAdmissionStatus(viewAdmission.id, st, viewAdmission.internal_notes)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      viewAdmission.status === st
                        ? 'bg-school-navy text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => handleDeleteAdmission(viewAdmission.id)}
                className="text-xs text-rose-600 hover:underline font-bold"
              >
                Delete Application
              </button>
              <button
                onClick={() => setViewAdmission(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CONTACT DETAIL REVIEW */}
      {viewContact && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono font-bold text-school-blue bg-blue-50 px-2 py-0.5 rounded">
                  Ref: {viewContact.reference_id}
                </span>
                <h3 className="font-serif font-bold text-xl text-school-navy mt-1">
                  {viewContact.name}
                </h3>
                <p className="text-xs text-slate-500">{viewContact.subject}</p>
              </div>
              <button onClick={() => setViewContact(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg text-xs space-y-2">
              <p><strong>Phone:</strong> {viewContact.phone}</p>
              <p><strong>Email:</strong> {viewContact.email}</p>
              <p className="text-slate-700 pt-2 border-t border-slate-200 leading-relaxed whitespace-pre-line">
                {viewContact.message}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => handleUpdateContactStatus(viewContact.id, 'Contacted')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 cursor-pointer"
              >
                Mark as Contacted
              </button>
              <button
                onClick={() => handleUpdateContactStatus(viewContact.id, 'Resolved')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-300 hover:bg-blue-100 cursor-pointer"
              >
                Mark as Resolved
              </button>
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-slate-100">
              <button
                onClick={() => handleDeleteContact(viewContact.id)}
                className="text-xs text-rose-600 hover:underline font-bold"
              >
                Delete Message
              </button>
              <button
                onClick={() => setViewContact(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: CREATE NOTICE */}
      {newNoticeOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h3 className="font-serif font-bold text-xl text-school-navy">Create School Notice</h3>
              <button onClick={() => setNewNoticeOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="e.g. Schedule of Term Examination"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none bg-white"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Admission">Admission</option>
                    <option value="Event">Event</option>
                    <option value="Examination">Examination</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Published Date</label>
                  <input
                    type="date"
                    required
                    value={noticeForm.published_date}
                    onChange={(e) => setNoticeForm({ ...noticeForm, published_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Notice Content</label>
                <textarea
                  required
                  rows={4}
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  placeholder="Official circular text..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none resize-y"
                />
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Attachment File Name (Optional)</label>
                <input
                  type="text"
                  value={noticeForm.attachment_name}
                  onChange={(e) => setNoticeForm({ ...noticeForm, attachment_name: e.target.value })}
                  placeholder="e.g. Circular_Nov_2026.pdf"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pin"
                  checked={noticeForm.is_pinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, is_pinned: e.target.checked })}
                />
                <label htmlFor="pin" className="font-semibold text-slate-700">Pin to top of notices</label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewNoticeOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white font-bold uppercase tracking-wider"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CREATE EVENT */}
      {newEventOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h3 className="font-serif font-bold text-xl text-school-navy">Schedule New Event</h3>
              <button onClick={() => setNewEventOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g. Annual Sports Tournament"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Date</label>
                  <input
                    type="text"
                    required
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    placeholder="e.g. December 22, 2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none bg-white"
                  >
                    <option value="Celebration">Celebration</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Academic">Academic</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Location</label>
                <input
                  type="text"
                  value={eventForm.location}
                  onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                  placeholder="e.g. School Sports Ground"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Event details..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none resize-y"
                />
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Event Image URL</label>
                <input
                  type="url"
                  required
                  value={eventForm.image_url}
                  onChange={(e) => setEventForm({ ...eventForm, image_url: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewEventOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white font-bold uppercase tracking-wider"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: ADD PHOTO */}
      {newPhotoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h3 className="font-serif font-bold text-xl text-school-navy">Add Gallery Photo</h3>
              <button onClick={() => setNewPhotoOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePhoto} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Photo Title</label>
                <input
                  type="text"
                  required
                  value={photoForm.title}
                  onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                  placeholder="e.g. Science Laboratory Session"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Category</label>
                <select
                  value={photoForm.category}
                  onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none bg-white"
                >
                  <option value="Campus">Campus</option>
                  <option value="Academics">Academics</option>
                  <option value="Sports">Sports</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Functions">Functions</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={photoForm.image_url}
                  onChange={(e) => setPhotoForm({ ...photoForm, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Caption (Optional)</label>
                <input
                  type="text"
                  value={photoForm.caption}
                  onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                  placeholder="Brief photo description..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewPhotoOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white font-bold uppercase tracking-wider"
                >
                  Add Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: ADD STAFF */}
      {newStaffOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h3 className="font-serif font-bold text-xl text-school-navy">Add Faculty Profile</h3>
              <button onClick={() => setNewStaffOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Faculty Name</label>
                  <input
                    type="text"
                    required
                    value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    placeholder="e.g. Dr. Anil Verma"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Designation</label>
                  <input
                    type="text"
                    required
                    value={staffForm.designation}
                    onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })}
                    placeholder="e.g. Senior PGT Physics"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Department</label>
                  <select
                    value={staffForm.department}
                    onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none bg-white"
                  >
                    <option value="Languages Department">Languages Department</option>
                    <option value="Science & Math">Science & Math</option>
                    <option value="Social Sciences & Commerce">Social Sciences & Commerce</option>
                    <option value="IT & Physical Education">IT & Physical Education</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Qualification</label>
                  <input
                    type="text"
                    required
                    value={staffForm.qualification}
                    onChange={(e) => setStaffForm({ ...staffForm, qualification: e.target.value })}
                    placeholder="e.g. M.Sc., B.Ed."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-school-navy uppercase tracking-wider mb-1">Photo URL</label>
                <input
                  type="url"
                  value={staffForm.photo_url}
                  onChange={(e) => setStaffForm({ ...staffForm, photo_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewStaffOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-school-navy hover:bg-school-blue text-white font-bold uppercase tracking-wider"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
