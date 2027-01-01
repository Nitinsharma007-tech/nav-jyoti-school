import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  Bell,
  Calendar,
  Camera,
  Users,
  IndianRupee,
  GraduationCap,
  Mail,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  Plus,
  Trash2,
  Upload,
  ChevronRight,
  ChevronDown,
  Download,
  FileBarChart2,
  Contact,
  Layers,
  FolderKanban,
  UserPlus,
  MessageCircle,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
  fetchStudentClasses,
  fetchStorageStatus,
  StorageStatus,
  uploadFile,
  getCurrentAdmin,
} from '../../services/api';
import { SchoolManagementPanel } from '../../components/admin/SchoolManagementPanel';
import { AchieversManagementPanel } from '../../components/admin/AchieversManagementPanel';
import { StudentManagementPanel } from '../../components/admin/StudentManagementPanel';
import { ReportManagementPanel } from '../../components/admin/ReportManagementPanel';
import { FeeMasterPanel } from '../../components/admin/FeeMasterPanel';
import { ClassManagementPanel } from '../../components/admin/ClassManagementPanel';
import { PendingNoticesPanel } from '../../components/admin/PendingNoticesPanel';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

type AdminTab =
  | 'overview'
  | 'school-profile'
  | 'school-leadership'
  | 'notices'
  | 'events'
  | 'gallery'
  | 'staff'
  | 'achievers'
  | 'add-student'
  | 'students-directory'
  | 'students-profiles'
  | 'class-management'
  | 'fee-master'
  | 'students-fees'
  | 'pending-notices'
  | 'reports'
  | 'admission'
  | 'contact';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useSchoolSettings();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'Dashboard': true,
    'School Management': true,
    'Student Management': true,
    'Fees Management': true,
    'Enquiries & Inbox': true,
  });

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  // Data states
  const [contactEnquiries, setContactEnquiries] = useState<any[]>([]);
  const [admissionEnquiries, setAdmissionEnquiries] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [settingsData, setSettingsData] = useState<Record<string, string>>({});
  const [studentTotal, setStudentTotal] = useState<number>(0);
  const [storageStatus, setStorageStatus] = useState<StorageStatus | null>(null);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modals
  const [newNoticeOpen, setNewNoticeOpen] = useState(false);
  const [newEventOpen, setNewEventOpen] = useState(false);
  const [newPhotoOpen, setNewPhotoOpen] = useState(false);
  const [newStaffOpen, setNewStaffOpen] = useState(false);

  // Forms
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
    image_url: '/images/campus/campus-assembly.jpg',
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
    photo_url: '',
    bio: ''
  });

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [cData, aData, nData, eData, gData, sData, setts, stCls, stStorage] = await Promise.allSettled([
        fetchContactEnquiries(),
        fetchAdmissionEnquiries(),
        fetchAdminNotices(),
        fetchAdminEvents(),
        fetchAdminGallery(),
        fetchAdminStaff(),
        fetchAdminSettings(),
        fetchStudentClasses(),
        fetchStorageStatus(),
      ]);

      if (cData.status === 'fulfilled') setContactEnquiries(cData.value || []);
      if (aData.status === 'fulfilled') setAdmissionEnquiries(aData.value || []);
      if (nData.status === 'fulfilled') setNotices(nData.value || []);
      if (eData.status === 'fulfilled') setEvents(eData.value || []);
      if (gData.status === 'fulfilled') setGallery(gData.value || []);
      if (sData.status === 'fulfilled') setStaff(sData.value || []);
      if (setts.status === 'fulfilled') setSettingsData(setts.value || {});
      if (stCls.status === 'fulfilled') setStudentTotal(stCls.value?.total || 0);
      if (stStorage.status === 'fulfilled' && stStorage.value) setStorageStatus(stStorage.value);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token || token === 'dev_token_sample') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      navigate('/admin/login');
      return;
    }
    getCurrentAdmin()
      .then(() => loadAllData())
      .catch(() => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        navigate('/admin/login');
      });
  }, [navigate, loadAllData]);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin/login');
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) {
      showNotification('error', 'No records found to export.');
      return;
    }
    const safeCell = (val: unknown) => {
      let s = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const keys = Object.keys(data[0]);
    const headers = keys.map(safeCell).join(',');
    const rows = data.map((obj) => keys.map((k) => safeCell(obj[k])).join(','));
    const csvBody = '\uFEFF' + [headers, ...rows].join('\r\n');
    const blob = new Blob([csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createNotice(noticeForm as any);
      setNotices((prev) => [created, ...prev]);
      showNotification('success', 'Official notice posted!');
      setNewNoticeOpen(false);
      setNoticeForm({ title: '', content: '', category: 'General', published_date: new Date().toISOString().split('T')[0], is_pinned: false, attachment_name: '' });
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to create notice');
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createEvent(eventForm as any);
      setEvents((prev) => [created, ...prev]);
      showNotification('success', 'Event published!');
      setNewEventOpen(false);
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to create event');
    }
  };

  const handleCreatePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.image_url) {
      showNotification('error', 'Upload a photo or provide an image URL.');
      return;
    }
    try {
      const created = await createGalleryItem(photoForm as any);
      setGallery((prev) => [created, ...prev]);
      showNotification('success', 'Photo added to campus gallery!');
      setNewPhotoOpen(false);
      setPhotoForm({ title: '', category: 'Campus', image_url: '', caption: '' });
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to add photo');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createStaffMember(staffForm as any);
      setStaff((prev) => [created, ...prev]);
      showNotification('success', 'Faculty member added!');
      setNewStaffOpen(false);
      setStaffForm({ name: '', designation: '', department: 'Languages Department', qualification: 'M.A., B.Ed.', experience: '8+ Years', photo_url: '', bio: '' });
    } catch (err: any) {
      showNotification('error', err?.message || 'Failed to add staff member');
    }
  };

  const navGroups: { title: string; items: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] }[] = [
    {
      title: 'Dashboard',
      items: [
        { id: 'overview' as AdminTab, label: 'Command Overview', icon: LayoutDashboard },
      ],
    },
    {
      title: 'School Management',
      items: [
        { id: 'school-profile' as AdminTab, label: 'School Profile & Hero', icon: Building2 },
        { id: 'school-leadership' as AdminTab, label: 'Principal & Director', icon: UserCheck },
        { id: 'notices' as AdminTab, label: 'Notices & Circulars', icon: Bell },
        { id: 'events' as AdminTab, label: 'Events & Activities', icon: Calendar },
        { id: 'gallery' as AdminTab, label: 'Campus Gallery', icon: Camera },
        { id: 'staff' as AdminTab, label: 'Faculty & Staff', icon: Users },
        { id: 'achievers' as AdminTab, label: 'Meritorious Students', icon: Trophy },
      ],
    },
    {
      title: 'Student Management',
      items: [
        { id: 'add-student' as AdminTab, label: 'Add New Student', icon: UserPlus },
        { id: 'students-directory' as AdminTab, label: 'Class-Wise Students', icon: Users },
        { id: 'students-profiles' as AdminTab, label: 'Profile Management', icon: Contact },
        { id: 'class-management' as AdminTab, label: 'Class Management', icon: FolderKanban },
      ],
    },
    {
      title: 'Fees Management',
      items: [
        { id: 'fee-master' as AdminTab, label: 'Fee Structure Master', icon: Layers },
        { id: 'students-fees' as AdminTab, label: 'Fee Collection & Receipt', icon: IndianRupee },
        { id: 'pending-notices' as AdminTab, label: 'Pending Notices', icon: MessageCircle },
        { id: 'reports' as AdminTab, label: 'Report Management', icon: FileBarChart2 },
      ],
    },
    {
      title: 'Enquiries & Inbox',
      items: [
        { id: 'admission' as AdminTab, label: 'Admission Enquiries', icon: GraduationCap, badge: admissionEnquiries.length },
        { id: 'contact' as AdminTab, label: 'Contact Messages', icon: Mail, badge: contactEnquiries.length },
      ],
    },
  ];

  const selectTab = (id: AdminTab) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex">
      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-school-navy-dark text-white flex flex-col border-r border-white/10 transition-transform duration-300 print:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header (Logo kept as-is) */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-white p-0.5 border-2 border-school-gold flex-shrink-0">
              <img src="/logo.png" alt="Nav Jyoti Logo" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="font-serif font-bold text-sm text-white truncate">{settings.school_name}</div>
              <div className="text-[10px] uppercase tracking-wider text-school-gold font-semibold">Staff Command Portal</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups (Collapsible Slide-Down Accordions) */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
          {navGroups.map((group) => {
            const isExpanded = openGroups[group.title] ?? true;
            return (
              <div key={group.title} className="rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-school-gold transition-colors cursor-pointer"
                >
                  <span>{group.title}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="space-y-1 overflow-hidden pb-1"
                    >
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => selectTab(item.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              active
                                ? 'bg-gradient-to-r from-school-gold to-school-gold-light text-school-navy shadow-md'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <Icon className={`w-4 h-4 ${active ? 'text-school-navy' : 'text-school-gold'}`} />
                              <span>{item.label}</span>
                            </span>
                            {typeof item.badge === 'number' && item.badge > 0 && (
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                active ? 'bg-school-navy text-white' : 'bg-white/15 text-school-gold'
                              }`}>
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Storage Quota & Bottom Actions */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          {storageStatus && (
            <div className={`p-3 rounded-xl border text-[11px] space-y-1.5 ${
              storageStatus.limit_reached
                ? 'bg-rose-500/20 border-rose-400/40 text-rose-100'
                : storageStatus.warning
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                : 'bg-white/5 border-white/10 text-slate-300'
            }`}>
              <div className="flex items-center justify-between font-bold">
                <span>{storageStatus.provider === 'gdrive' ? 'Google Drive' : 'Local Storage'}</span>
                <span>{storageStatus.percent_used}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    storageStatus.limit_reached
                      ? 'bg-rose-400'
                      : storageStatus.warning
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, storageStatus.percent_used)}%` }}
                />
              </div>
              <div className="text-[10px] opacity-90">
                {storageStatus.used_gb} GB / {storageStatus.limit_gb} GB limit
              </div>
            </div>
          )}
          <Link
            to="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-school-gold" />
            <span>View Live Website</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 h-16 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-school-navy hover:bg-slate-200 cursor-pointer"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-school-navy leading-tight">
                {navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Staff Portal'}
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Academic Session {settings.academic_year} • Samalkha, Karnal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-school-navy text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>
          </div>
        </header>

        {/* Feedback Toast */}
        <AnimatePresence>
          {storageStatus && (storageStatus.warning || storageStatus.limit_reached) && (
            <div className={`mx-4 sm:mx-8 mt-4 p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${
              storageStatus.limit_reached
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <span>
                {storageStatus.limit_reached
                  ? `Storage Limit Reached (${storageStatus.used_gb} GB / ${storageStatus.limit_gb} GB): New uploads are blocked to protect your 15 GB Google Drive quota.`
                  : `Storage Warning: ${storageStatus.used_gb} GB of ${storageStatus.limit_gb} GB used (${storageStatus.percent_used}%).`}
              </span>
            </div>
          )}
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="fixed top-20 right-4 sm:right-8 z-50 max-w-md print:hidden"
            >
              <div className={`px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 text-xs font-semibold ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                {feedback.type === 'success'
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  : <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />}
                <span>{feedback.message}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Panel Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div onClick={() => setActiveTab('students-directory')} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-school-blue flex items-center justify-center"><Users className="w-5 h-5" /></div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-3xl font-bold text-school-navy">{studentTotal}</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1">Enrolled Students</div>
                </div>

                <div onClick={() => setActiveTab('students-fees')} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-50 text-school-gold-dark flex items-center justify-center"><IndianRupee className="w-5 h-5" /></div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-lg font-bold text-school-navy">Fee Counter</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1">Collect Fees & Digital Receipts</div>
                </div>

                <div onClick={() => setActiveTab('admission')} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 text-school-emerald flex items-center justify-center"><GraduationCap className="w-5 h-5" /></div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-3xl font-bold text-school-navy">{admissionEnquiries.length}</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1">Admission Enquiries</div>
                </div>

                <div onClick={() => setActiveTab('school-leadership')} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-school-navy text-school-gold flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-lg font-bold text-school-navy">School Management</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1">Edit Website, Principal & Director</div>
                </div>
              </div>

              {/* Quick Launch Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
                  <h2 className="font-serif text-xl font-bold text-school-navy">School Management Quick Actions</h2>
                  <p className="text-xs text-slate-500">Update live website content, leadership photos, notices, events, and gallery.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => setActiveTab('school-profile')} className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left transition-colors cursor-pointer">
                      <Building2 className="w-5 h-5 text-school-blue mb-2" />
                      <div className="text-xs font-bold text-school-navy">School Profile & Hero</div>
                    </button>
                    <button onClick={() => setActiveTab('school-leadership')} className="p-4 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 text-left transition-colors cursor-pointer">
                      <UserCheck className="w-5 h-5 text-school-gold-dark mb-2" />
                      <div className="text-xs font-bold text-school-navy">Principal & Director</div>
                    </button>
                    <button onClick={() => setActiveTab('gallery')} className="p-4 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-left transition-colors cursor-pointer">
                      <Camera className="w-5 h-5 text-school-emerald mb-2" />
                      <div className="text-xs font-bold text-school-navy">Campus Gallery ({gallery.length})</div>
                    </button>
                    <button onClick={() => setActiveTab('notices')} className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left transition-colors cursor-pointer">
                      <Bell className="w-5 h-5 text-school-blue mb-2" />
                      <div className="text-xs font-bold text-school-navy">Notices ({notices.length})</div>
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
                  <h2 className="font-serif text-xl font-bold text-school-navy">Student Management Quick Actions</h2>
                  <p className="text-xs text-slate-500">Import class rosters from Excel/CSV, manage student profiles & photos, and issue digital fee receipts.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button onClick={() => setActiveTab('students-directory')} className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left transition-colors cursor-pointer">
                      <Users className="w-5 h-5 text-school-blue mb-2" />
                      <div className="text-xs font-bold text-school-navy">Class Directory & Import</div>
                    </button>
                    <button onClick={() => setActiveTab('students-fees')} className="p-4 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 text-left transition-colors cursor-pointer">
                      <IndianRupee className="w-5 h-5 text-school-gold-dark mb-2" />
                      <div className="text-xs font-bold text-school-navy">Fee & Receipts</div>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'school-profile' && (
            <SchoolManagementPanel
              mode="profile"
              settingsData={settingsData}
              onSettingsChange={setSettingsData}
              onFeedback={showNotification}
            />
          )}

          {activeTab === 'school-leadership' && (
            <SchoolManagementPanel
              mode="leadership"
              settingsData={settingsData}
              onSettingsChange={setSettingsData}
              onFeedback={showNotification}
            />
          )}

          {activeTab === 'achievers' && (
            <AchieversManagementPanel
              settingsData={settingsData}
              onSettingsChange={setSettingsData}
              onFeedback={showNotification}
            />
          )}

          {activeTab === 'add-student' && (
            <StudentManagementPanel mode="add" onFeedback={showNotification} />
          )}

          {activeTab === 'students-directory' && (
            <StudentManagementPanel mode="directory" onFeedback={showNotification} />
          )}

          {activeTab === 'students-profiles' && (
            <StudentManagementPanel mode="profiles" onFeedback={showNotification} />
          )}

          {activeTab === 'class-management' && (
            <ClassManagementPanel onFeedback={showNotification} />
          )}

          {activeTab === 'fee-master' && (
            <FeeMasterPanel onFeedback={showNotification} />
          )}

          {activeTab === 'students-fees' && (
            <StudentManagementPanel mode="fees" onFeedback={showNotification} />
          )}

          {activeTab === 'pending-notices' && (
            <PendingNoticesPanel onFeedback={showNotification} />
          )}

          {activeTab === 'reports' && (
            <ReportManagementPanel onFeedback={showNotification} />
          )}

          {/* Notices Tab */}
          {activeTab === 'notices' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-school-navy">Notices & Circulars</h2>
                <button onClick={() => setNewNoticeOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">
                  <Plus className="w-4 h-4 text-school-gold" /> New Notice
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notices.map((n) => (
                  <div key={n.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-school-blue bg-blue-50 px-2 py-0.5 rounded">{n.category}</span>
                      <h3 className="font-bold text-school-navy text-sm mt-1">{n.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.content}</p>
                    </div>
                    <button onClick={() => { setNotices((prev) => prev.filter((x) => x.id !== n.id)); deleteNotice(n.id).catch(() => loadAllData()); }} className="p-2 h-fit rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events Tab */}
          {activeTab === 'events' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-school-navy">School Events</h2>
                <button onClick={() => setNewEventOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">
                  <Plus className="w-4 h-4 text-school-gold" /> New Event
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {events.map((evt) => (
                  <div key={evt.id} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                    <img src={evt.image_url} alt={evt.title} className="w-full h-36 object-cover" />
                    <div className="p-4 flex justify-between items-start gap-2">
                      <div>
                        <div className="text-[11px] font-bold text-school-blue">{evt.date}</div>
                        <h3 className="font-bold text-sm text-school-navy">{evt.title}</h3>
                      </div>
                      <button onClick={() => { setEvents((prev) => prev.filter((x) => x.id !== evt.id)); deleteEvent(evt.id).catch(() => loadAllData()); }} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Tab */}
          {activeTab === 'gallery' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-school-navy">Campus Gallery</h2>
                <button onClick={() => setNewPhotoOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">
                  <Plus className="w-4 h-4 text-school-gold" /> Add Photo
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {gallery.map((g) => (
                  <div key={g.id} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                    <img src={g.image_url} alt={g.title} className="w-full h-44 object-cover" />
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-school-blue">{g.category}</span>
                        <h3 className="font-bold text-sm text-school-navy truncate">{g.title}</h3>
                      </div>
                      <button onClick={() => { setGallery((prev) => prev.filter((x) => x.id !== g.id)); deleteGalleryItem(g.id).catch(() => loadAllData()); }} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Staff Tab */}
          {activeTab === 'staff' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-school-navy">Faculty & Staff Profiles</h2>
                <button onClick={() => setNewStaffOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">
                  <Plus className="w-4 h-4 text-school-gold" /> Add Faculty
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {staff.map((st) => (
                  <div key={st.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={st.photo_url || '/logo.png'} alt={st.name} className="w-12 h-12 rounded-xl object-cover border border-school-gold" />
                      <div>
                        <h3 className="font-bold text-sm text-school-navy">{st.name}</h3>
                        <p className="text-xs text-school-blue font-medium">{st.designation}</p>
                        <p className="text-[11px] text-slate-500">{st.department}</p>
                      </div>
                    </div>
                    <button onClick={() => { setStaff((prev) => prev.filter((x) => x.id !== st.id)); deleteStaffMember(st.id).catch(() => loadAllData()); }} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admission Enquiries Tab */}
          {activeTab === 'admission' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-school-navy">Admission Enquiries ({admissionEnquiries.length})</h2>
                <button onClick={() => exportToCSV(admissionEnquiries, 'admission_enquiries')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-school-navy cursor-pointer">
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>
              <div className="space-y-3">
                {admissionEnquiries.map((a) => (
                  <div key={a.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-school-blue">{a.reference_id} • {a.class_applying_for}</div>
                      <div className="font-bold text-school-navy">{a.student_name} (Parent: {a.parent_name})</div>
                      <div className="text-xs text-slate-500">{a.phone} • {a.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={a.status || 'Pending'}
                        onChange={(e) => { const st = e.target.value; setAdmissionEnquiries((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: st } : x))); updateAdmissionEnquiry(a.id, st).catch(() => loadAllData()); }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option>Pending</option>
                        <option>Under Review</option>
                        <option>Interview Scheduled</option>
                        <option>Approved</option>
                      </select>
                      <button onClick={() => { setAdmissionEnquiries((prev) => prev.filter((x) => x.id !== a.id)); deleteAdmissionEnquiry(a.id).catch(() => loadAllData()); }} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact Messages Tab */}
          {activeTab === 'contact' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-school-navy">Contact Messages ({contactEnquiries.length})</h2>
                <button onClick={() => exportToCSV(contactEnquiries, 'contact_messages')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-school-navy cursor-pointer">
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>
              <div className="space-y-3">
                {contactEnquiries.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-school-blue">{c.reference_id} • {c.subject}</div>
                      <div className="font-bold text-school-navy">{c.name} ({c.phone})</div>
                      <p className="text-xs text-slate-600 mt-1">{c.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={c.status || 'Pending'}
                        onChange={(e) => { const st = e.target.value; setContactEnquiries((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: st } : x))); updateContactEnquiry(c.id, st).catch(() => loadAllData()); }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option>Pending</option>
                        <option>Responded</option>
                        <option>Resolved</option>
                      </select>
                      <button onClick={() => { setContactEnquiries((prev) => prev.filter((x) => x.id !== c.id)); deleteContactEnquiry(c.id).catch(() => loadAllData()); }} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Simple Modals for Notice, Event, Photo, Staff */}
      {newNoticeOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateNotice} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-school-navy">Post Official Notice</h3>
            <input required placeholder="Notice Title" value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <select value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
              <option>General</option><option>Admission</option><option>Academic</option><option>Event</option><option>Examination</option>
            </select>
            <textarea required rows={4} placeholder="Notice details..." value={noticeForm.content} onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewNoticeOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">Publish</button>
            </div>
          </form>
        </div>
      )}

      {newEventOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateEvent} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-school-navy">Add School Event</h3>
            <input required placeholder="Event Title" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input required placeholder="Date (e.g. January 26, 2027)" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <textarea required rows={3} placeholder="Event description..." value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewEventOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">Publish</button>
            </div>
          </form>
        </div>
      )}

      {newPhotoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreatePhoto} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-school-navy">Add Campus Photo</h3>
            <input required placeholder="Photo Title" value={photoForm.title} onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <select value={photoForm.category} onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
              <option>Campus</option><option>Academics</option><option>Sports</option><option>Cultural</option>
            </select>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" /> Upload Image File
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const res = await uploadFile(file, 'school_management/gallery');
                  setPhotoForm((p) => ({ ...p, image_url: res.url }));
                }
              }} />
            </label>
            <input placeholder="Or paste Image URL" value={photoForm.image_url} onChange={(e) => setPhotoForm({ ...photoForm, image_url: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewPhotoOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">Save Photo</button>
            </div>
          </form>
        </div>
      )}

      {newStaffOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateStaff} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-school-navy">Add Faculty Member</h3>
            <input required placeholder="Full Name" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input required placeholder="Designation (e.g. PGT Physics)" value={staffForm.designation} onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" /> Upload Photo
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const res = await uploadFile(file, 'school_management/staff');
                  setStaffForm((p) => ({ ...p, photo_url: res.url }));
                }
              }} />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewStaffOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-school-navy text-white text-xs font-semibold cursor-pointer">Add Faculty</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
