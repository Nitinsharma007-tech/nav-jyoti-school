import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  ArrowLeft,
  Upload,
  FileSpreadsheet,
  Search,
  Plus,
  Edit,
  Trash2,
  Receipt,
  Printer,
  X,
  CheckCircle2,
  IndianRupee,
  Download,
  UserCheck,
  CreditCard,
  Banknote,
  Smartphone,
  Camera,
  Lock,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  StudentRecord,
  ClassPillItem,
  API_BASE,
  getFeeUptoLabel,
  StudentDocumentRecord,
  FeePaymentRecord,
  ClassFeeMasterItem,
  TransportVillageItem,
  StudentSortOption,
  sortStudentList,
  exportStudentsToExcel,
  fetchStudents,
  fetchStudentClasses,
  fetchFeeMaster,
  lookupStudentsForFee,
  createStudent,
  updateStudent,
  deleteStudent,
  importStudentsFile,
  recordStudentFeePayment,
  fetchRecentFeePayments,
  syncFeeSheetNow,
  syncAllStorageNow,
  uploadFile,
  buildStudentUploadFolder,
  extractStudentDocument,
  linkStudentSibling,
  unlinkStudentSibling,
} from '../../services/api';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';
import { FeeReceiptTemplate } from './FeeReceiptTemplate';
import { StudentProfileView } from './StudentProfileView';
import { SiblingConfirmDialog } from './SiblingConfirmDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface StudentManagementPanelProps {
  mode: 'directory' | 'add' | 'import' | 'fees' | 'profiles';
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

const STANDARD_CLASSES = [
  'Nursery', 'L.K.G', 'U.K.G',
  '1st', '2nd', '3rd', '4th', '5th',
  '6th', '7th', '8th', '9th', '10th',
  '11th', '12th'
];

const ADMISSION_ELIGIBLE_CLASSES = new Set(['Nursery', 'L.K.G', 'U.K.G', '1st', '6th', '9th', '11th', 'Class I', 'Class VI', 'Class IX', 'Class XI']);

export const StudentManagementPanel: React.FC<StudentManagementPanelProps> = ({
  mode,
  onFeedback,
}) => {
  const { settings } = useSchoolSettings();

  // Directory state
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [classStats, setClassStats] = useState<{ total: number; classes: { class_name: string; count: number }[]; pills?: ClassPillItem[] }>({ total: 0, classes: [] });
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<StudentSortOption>('roll_asc');
  const [loading, setLoading] = useState(false);

  // Add / Edit Student modal & Full Profile View
  const [profileStudent, setProfileStudent] = useState<StudentRecord | null>(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [addStep, setAddStep] = useState<'upload' | 'details'>('upload');
  const [extractingDoc, setExtractingDoc] = useState(false);
  const [modalDocType, setModalDocType] = useState('Aadhaar Card');
  const [modalDocuments, setModalDocuments] = useState<StudentDocumentRecord[]>([]);
  const [lockedFields, setLockedFields] = useState<{
    full_name: boolean;
    father_name: boolean;
    mother_name: boolean;
    dob: boolean;
  }>({ full_name: false, father_name: false, mother_name: false, dob: false });
  const [classMaster, setClassMaster] = useState<ClassFeeMasterItem[]>([]);
  const [villages, setVillages] = useState<TransportVillageItem[]>([]);
  const [studentForm, setStudentForm] = useState({
    admission_no: '',
    roll_no: '',
    full_name: '',
    class_name: 'Class X',
    section: 'A',
    father_name: '',
    mother_name: '',
    phone: '',
    email: '',
    address: '',
    dob: '',
    gender: 'Male',
    aadhaar_no: '',
    photo_url: '',
    annual_fee: '24000',
    uses_transport: false,
    village_name: '',
    is_new_admission: false,
    monthly_tuition: '0',
    monthly_transport: '0',
    concession: '0',
    status: 'Active',
  });

  // Import Excel / CSV modal state
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ created: number; updated: number; skipped: number; errors: string[] } | null>(null);

  // Fee Management & Receipt state
  const [feeSearchClass, setFeeSearchClass] = useState('All');
  const [feeSearchRoll, setFeeSearchRoll] = useState('');
  const [feeLookupResults, setFeeLookupResults] = useState<StudentRecord[]>([]);
  const [selectedFeeStudent, setSelectedFeeStudent] = useState<StudentRecord | null>(null);
  const [recentReceipts, setRecentReceipts] = useState<any[]>([]);
  const [feeForm, setFeeForm] = useState({
    amount_paid: '',
    receipt_no: '',
    payment_mode: 'Cash',
    fee_period: 'Tuition Fee - Q1',
    fee_upto: '',
    payment_date: new Date().toISOString().split('T')[0],
    remarks: '',
    concession: '',
    concession_note: '',
  });
  const [submittingFee, setSubmittingFee] = useState(false);
  const [applyToFamily, setApplyToFamily] = useState(true);
  const [feeSibClass, setFeeSibClass] = useState('Class X');
  const [feeSibStudents, setFeeSibStudents] = useState<StudentRecord[]>([]);
  const [selectedFeeSibId, setSelectedFeeSibId] = useState<string>('');
  const [linkingFeeSib, setLinkingFeeSib] = useState(false);
  const [confirmFeeSibCandidate, setConfirmFeeSibCandidate] = useState<StudentRecord | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<StudentRecord | null>(null);
  const [deletingStudent, setDeletingStudent] = useState(false);
  const [syncingSheet, setSyncingSheet] = useState(false);
  const [syncingStorage, setSyncingStorage] = useState(false);
  const [sheetUrl, setSheetUrl] = useState<string>('');

  useEffect(() => {
    if (mode !== 'fees' || !selectedFeeStudent) return;
    fetchStudents({ class_name: feeSibClass })
      .then((list) => {
        const filtered = list.filter(
          (s) => s.id !== selectedFeeStudent.id && !(selectedFeeStudent.siblings || []).some((sb) => sb.id === s.id)
        );
        setFeeSibStudents(filtered);
        setSelectedFeeSibId(filtered[0] ? String(filtered[0].id) : '');
      })
      .catch(() => setFeeSibStudents([]));
  }, [mode, feeSibClass, selectedFeeStudent]);
  const [activeReceipt, setActiveReceipt] = useState<{ receipt: FeePaymentRecord; student: Partial<StudentRecord> } | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const [list, cls] = await Promise.all([
        fetchStudents({ class_name: 'All' }),
        fetchStudentClasses(),
      ]);
      setStudents(list);
      setClassStats(cls);
    } catch (err: any) {
      onFeedback('error', err.message || 'Could not load students. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  }, [onFeedback]);

  const filteredDirectoryStudents = useMemo(() => {
    let base = students;
    if (selectedClass !== 'All') {
      if (selectedClass.includes('||')) {
        const [cls, sec, stm] = selectedClass.split('||');
        base = base.filter(
          (st) =>
            st.class_name === cls &&
            (st.section || '').trim() === sec &&
            (st.stream || '').trim() === stm
        );
      } else {
        base = base.filter((st) => st.class_name === selectedClass);
      }
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((st) =>
      [
        st.full_name,
        st.roll_no,
        st.admission_no,
        st.father_name,
        st.phone,
        st.father_phone,
        st.class_name,
        st.section,
        st.stream,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [students, selectedClass, searchQuery]);

  const loadFeeData = useCallback(async () => {
    try {
      const [cls, recents] = await Promise.all([
        fetchStudentClasses(),
        fetchRecentFeePayments(),
      ]);
      setClassStats(cls);
      setRecentReceipts(recents);
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    fetchFeeMaster()
      .then((m) => {
        setClassMaster(m.classes);
        setVillages(m.villages);
        if (mode === 'add') {
          const rule = m.classes.find((c) => c.class_name === studentForm.class_name);
          setStudentForm((prev) => ({
            ...prev,
            admission_no: prev.admission_no || `NJ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
            monthly_tuition: String(rule?.monthly_fee ?? 0),
          }));
        }
      })
      .catch(() => {});
  }, [mode]);

  useEffect(() => {
    if (mode === 'directory' || mode === 'profiles') {
      loadDirectory();
    } else if (mode === 'fees') {
      loadFeeData();
    }
  }, [mode, loadDirectory, loadFeeData]);

  const openAddModal = () => {
    setEditingStudent(null);
    setAddStep('upload');
    setModalDocuments([]);
    setLockedFields({ full_name: false, father_name: false, mother_name: false, dob: false });
    const defaultCls = selectedClass !== 'All' ? selectedClass : 'Class X';
    const clsRule = classMaster.find((c) => c.class_name === defaultCls);
    setStudentForm({
      admission_no: `NJ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      roll_no: '',
      full_name: '',
      class_name: defaultCls,
      section: 'A',
      father_name: '',
      mother_name: '',
      phone: '',
      email: '',
      address: '',
      dob: '',
      gender: 'Male',
      aadhaar_no: '',
      photo_url: '',
      annual_fee: '24000',
      uses_transport: false,
      village_name: '',
      is_new_admission: false,
      monthly_tuition: String(clsRule?.monthly_fee ?? 0),
      monthly_transport: '0',
      concession: '0',
      status: 'Active',
    });
    setStudentModalOpen(true);
  };

  const openEditModal = (student: StudentRecord) => {
    setEditingStudent(student);
    setAddStep('details');
    const docs = student.documents || [];
    setModalDocuments(docs);
    setLockedFields({
      full_name: false,
      father_name: false,
      mother_name: false,
      dob: false,
    });
    const clsRule = classMaster.find((c) => c.class_name === student.class_name);
    const months = clsRule?.annual_months ?? 12;
    setStudentForm({
      admission_no: student.admission_no,
      roll_no: student.roll_no,
      full_name: student.full_name,
      class_name: student.class_name,
      section: student.section,
      father_name: student.father_name || '',
      mother_name: student.mother_name || '',
      phone: student.phone || '',
      email: student.email || '',
      address: student.address || '',
      dob: student.dob || '',
      gender: student.gender || 'Male',
      aadhaar_no: student.aadhaar_no || '',
      photo_url: student.photo_url || '',
      annual_fee: String(student.annual_fee ?? 24000),
      uses_transport: Boolean(student.uses_transport),
      village_name: student.village_name || '',
      is_new_admission: Boolean(student.is_new_admission),
      monthly_tuition: String(student.tuition_fee ? Math.round(student.tuition_fee / months) : (clsRule?.monthly_fee ?? 0)),
      monthly_transport: String(student.transport_fee ? Math.round(student.transport_fee / months) : 0),
      concession: String(student.concession ?? 0),
      status: student.status || 'Active',
    });
    setStudentModalOpen(true);
  };

  const handleStudentPhotoUpload = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const folder = buildStudentUploadFolder(studentForm.class_name, studentForm.full_name, studentForm.admission_no);
      const res = await uploadFile(file, folder);
      setStudentForm((prev) => ({ ...prev, photo_url: res.url }));
      onFeedback('success', 'Student photo uploaded!');
    } catch (err: any) {
      onFeedback('error', err.message || 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const selectedClsRule = classMaster.find((c) => c.class_name === studentForm.class_name);
  const selectedMonths = selectedClsRule?.annual_months ?? 12;
  const isAdmissionEligible = ADMISSION_ELIGIBLE_CLASSES.has(studentForm.class_name);
  const fixedAdmissionCharge = (studentForm.is_new_admission && isAdmissionEligible)
    ? (selectedClsRule?.admission_charge ?? 0)
    : 0;

  const computedModalAutoFee = (() => {
    const tuition = (parseFloat(studentForm.monthly_tuition) || 0) * selectedMonths;
    const transport = studentForm.uses_transport
      ? (parseFloat(studentForm.monthly_transport) || 0) * selectedMonths
      : 0;
    const conc = parseFloat(studentForm.concession) || 0;
    return Math.max(0, tuition + fixedAdmissionCharge + transport - conc);
  })();

  const handleExtractDocument = async (file?: File) => {
    if (!file) return;
    setExtractingDoc(true);
    try {
      const res = await extractStudentDocument(file);
      const newDoc: StudentDocumentRecord = {
        id: `doc-${Date.now()}`,
        title: modalDocType,
        doc_type: modalDocType,
        url: res.url,
        file_name: res.original_name || file.name,
        uploaded_at: new Date().toISOString().split('T')[0],
      };
      setModalDocuments((prev) => [newDoc, ...prev]);

      const ext = res.extracted;
      setStudentForm((prev) => ({
        ...prev,
        full_name: ext.full_name || prev.full_name,
        father_name: ext.father_name || prev.father_name,
        mother_name: ext.mother_name || prev.mother_name,
        dob: ext.dob || prev.dob,
        aadhaar_no: ext.aadhaar_no || prev.aadhaar_no,
        gender: ext.gender || prev.gender,
      }));
      setLockedFields({
        full_name: false,
        father_name: false,
        mother_name: false,
        dob: false,
      });
      setAddStep('details');
      if (ext.full_name || ext.father_name || ext.mother_name || ext.dob || ext.aadhaar_no) {
        onFeedback('success', 'Document uploaded! Details extracted — you can review or edit any field.');
      } else if (!res.raw_text_found) {
        onFeedback('error', 'Document attached, but text could not be read (if it is a password-protected e-Aadhaar PDF, upload a photo/screenshot or enter details below).');
      } else {
        onFeedback('success', 'Document attached! Please enter or verify the student details below.');
      }
    } catch (err: any) {
      onFeedback('error', err.message || 'Document extraction failed.');
    } finally {
      setExtractingDoc(false);
    }
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const tuitionAnnual = (parseFloat(studentForm.monthly_tuition) || 0) * selectedMonths;
      const transportAnnual = studentForm.uses_transport
        ? (parseFloat(studentForm.monthly_transport) || 0) * selectedMonths
        : 0;
      const payload = {
        ...studentForm,
        tuition_fee: tuitionAnnual,
        transport_fee: transportAnnual,
        admission_fee: fixedAdmissionCharge,
        annual_fee: computedModalAutoFee,
        concession: parseFloat(studentForm.concession) || 0,
        documents: modalDocuments,
      };
      if (editingStudent) {
        await updateStudent(editingStudent.id, payload);
        onFeedback('success', `Updated ${studentForm.full_name}'s record.`);
      } else {
        await createStudent(payload);
        onFeedback('success', `Added ${studentForm.full_name} to ${studentForm.class_name}.`);
      }
      setStudentModalOpen(false);
      if (mode === 'add') {
        openAddModal();
        setStudentModalOpen(false);
      } else {
        loadDirectory();
      }
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to save student.');
    }
  };

  const handleDeleteStudent = (student: StudentRecord) => {
    setDeleteCandidate(student);
  };

  const confirmDeleteStudent = async () => {
    if (!deleteCandidate) return;
    setDeletingStudent(true);
    try {
      await deleteStudent(deleteCandidate.id);
      setDeleteCandidate(null);
      onFeedback('success', 'Student record removed.');
      loadDirectory();
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to delete student.');
    } finally {
      setDeletingStudent(false);
    }
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) {
      onFeedback('error', 'Please select a .xlsx or .csv file first.');
      return;
    }
    setImporting(true);
    try {
      const res = await importStudentsFile(importFile);
      setImportResult(res);
      onFeedback('success', `Import complete: ${res.created} created, ${res.updated} updated.`);
      loadDirectory();
    } catch (err: any) {
      onFeedback('error', err.message || 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const handleFeeLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const results = await lookupStudentsForFee({
        class_name: feeSearchClass,
        roll_no: feeSearchRoll,
      });
      setFeeLookupResults(results);
      if (results.length === 1) {
        selectFeeStudent(results[0]);
      } else if (results.length === 0) {
        onFeedback('error', 'No student matched that Class and Roll No.');
      }
    } catch (err: any) {
      onFeedback('error', err.message || 'Lookup failed.');
    }
  };

  const selectFeeStudent = (st: StudentRecord) => {
    setSelectedFeeStudent(st);
    setFeeForm((prev) => ({ ...prev, fee_upto: getFeeUptoLabel(st) }));
  };

  const handleCollectFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFeeStudent) return;
    const amount = parseFloat(feeForm.amount_paid);
    if (!amount || amount <= 0) {
      onFeedback('error', 'Enter a valid fee amount.');
      return;
    }
    setSubmittingFee(true);
    try {
      const res = await recordStudentFeePayment(selectedFeeStudent.id, {
        amount_paid: amount,
        receipt_no: feeForm.receipt_no.trim() || undefined,
        payment_mode: feeForm.payment_mode,
        fee_period: feeForm.fee_period,
        fee_upto: feeForm.fee_upto.trim() || undefined,
        payment_date: feeForm.payment_date,
        remarks: feeForm.remarks,
        concession: parseFloat(feeForm.concession) || 0,
        concession_note: feeForm.concession_note,
        apply_to_family: applyToFamily,
      });
      setSelectedFeeStudent(res.student);
      setFeeLookupResults((prev) => prev.map((s) => (s.id === res.student.id ? res.student : s)));
      setStudents((prev) => prev.map((s) => (s.id === res.student.id ? res.student : s)));
      setActiveReceipt({ receipt: res.receipt, student: res.student });
      setFeeForm((prev) => ({ ...prev, amount_paid: '', receipt_no: '', remarks: '', concession: '', concession_note: '' }));
      onFeedback('success', `Fee recorded! Digital Receipt ${res.receipt.receipt_no} generated.`);
      loadFeeData();
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to record fee payment.');
    } finally {
      setSubmittingFee(false);
    }
  };

  const handleLinkFeeSibling = () => {
    const target = feeSibStudents.find((s) => String(s.id) === selectedFeeSibId);
    if (!selectedFeeStudent || !target) {
      onFeedback('error', 'Select a student from the class list to link.');
      return;
    }
    setConfirmFeeSibCandidate(target);
  };

  const confirmAndLinkFeeSibling = async () => {
    if (!selectedFeeStudent || !confirmFeeSibCandidate) return;
    const target = confirmFeeSibCandidate;
    setLinkingFeeSib(true);
    try {
      const updated = await linkStudentSibling(selectedFeeStudent.id, {
        admission_no: target.admission_no,
      });
      selectFeeStudent(updated);
      setConfirmFeeSibCandidate(null);
      onFeedback('success', `${target.full_name} linked & contact numbers synced!`);
    } catch (err: any) {
      onFeedback('error', err.message || 'Sibling not found.');
    } finally {
      setLinkingFeeSib(false);
    }
  };

  const handleUnlinkFeeSibling = async (sibId: number) => {
    if (!selectedFeeStudent) return;
    try {
      const updated = await unlinkStudentSibling(selectedFeeStudent.id, sibId);
      selectFeeStudent(updated);
      onFeedback('success', 'Sibling unlinked.');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to unlink sibling.');
    }
  };

  const availableClasses =
    classStats.classes.length > 0
      ? classStats.classes.map((c) => c.class_name)
      : STANDARD_CLASSES;

  const importModalElement = (
    <AnimatePresence>
      {importModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 bg-school-navy text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-school-gold" />
                <h3 className="font-serif text-lg font-bold text-white">
                  Import Students from Excel (.xlsx) or CSV
                </h3>
              </div>
              <button onClick={() => setImportModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  Upload a class roster spreadsheet to create or update students in bulk.
                </p>
                <a
                  href={`${API_BASE}/students/sample-csv`}
                  onClick={async (e) => {
                    e.preventDefault();
                    const res = await fetch(`${API_BASE}/students/sample-csv`, {
                      headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
                    });
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'navjyoti_students_template.csv';
                    a.click();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-school-navy font-semibold text-xs flex-shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-school-blue" />
                  <span>Sample CSV</span>
                </a>
              </div>

              <form onSubmit={handleImportSubmit} className="space-y-4">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-school-gold rounded-2xl p-8 bg-slate-50/70 hover:bg-amber-50/20 transition-all cursor-pointer text-center">
                  <div className="w-12 h-12 rounded-xl bg-school-navy/10 text-school-navy flex items-center justify-center mb-3">
                    <Upload className="w-6 h-6 text-school-blue" />
                  </div>
                  <p className="text-sm font-bold text-school-navy">
                    {importFile ? importFile.name : 'Click to select an Excel (.xlsx) or CSV (.csv) file'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Columns: Admission No, Roll No, Full Name, Class, Section, Father Name, Phone, Pending Fee
                  </p>
                  <input
                    type="file"
                    accept=".csv,.xlsx"
                    className="hidden"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  />
                </label>

                {importResult && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Import Summary</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-white p-2 rounded-lg text-center border border-emerald-100">
                        <div className="text-lg font-bold text-emerald-700">{importResult.created}</div>
                        <div className="text-[10px] uppercase font-semibold text-slate-500">Created</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg text-center border border-emerald-100">
                        <div className="text-lg font-bold text-school-blue">{importResult.updated}</div>
                        <div className="text-[10px] uppercase font-semibold text-slate-500">Updated</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg text-center border border-emerald-100">
                        <div className="text-lg font-bold text-amber-600">{importResult.skipped}</div>
                        <div className="text-[10px] uppercase font-semibold text-slate-500">Skipped / Duplicate</div>
                      </div>
                    </div>
                    {importResult.errors && importResult.errors.length > 0 && (
                      <div className="mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-800 max-h-32 overflow-y-auto space-y-1">
                        <div className="font-bold">Rejected Duplicate / Invalid Rows:</div>
                        <ul className="list-disc pl-4 space-y-0.5">
                          {importResult.errors.map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setImportModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={!importFile || importing}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-school-gold" />
                    <span>{importing ? 'Importing...' : 'Import Students'}</span>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ==================== VIEW 1: IMPORT EXCEL / CSV ====================
  if (mode === 'import') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-emerald mb-1">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Student Management • Bulk Import</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-school-navy">
                Import Students from Excel (.xlsx) or CSV
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Upload your class roster spreadsheet to create or update student records in the database automatically.
              </p>
            </div>
            <a
              href={`${API_BASE}/students/sample-csv`}
              onClick={async (e) => {
                e.preventDefault();
                const res = await fetch(`${API_BASE}/students/sample-csv`, {
                  headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
                });
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'navjyoti_students_template.csv';
                a.click();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-school-navy font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-school-blue" />
              <span>Download Sample CSV</span>
            </a>
          </div>

          <form onSubmit={handleImportSubmit} className="mt-6 space-y-6">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-school-gold rounded-2xl p-10 bg-slate-50/70 hover:bg-amber-50/20 transition-all cursor-pointer text-center">
              <div className="w-16 h-16 rounded-2xl bg-school-navy/10 text-school-navy flex items-center justify-center mb-4">
                <Upload className="w-8 h-8 text-school-blue" />
              </div>
              <p className="text-sm font-bold text-school-navy">
                {importFile ? importFile.name : 'Click to select an Excel (.xlsx) or CSV (.csv) file'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Supported columns: Admission No, Roll No, Full Name, Class, Section, Father Name, Mother Name, Phone, Address, Pending Fee
              </p>
              <input
                type="file"
                accept=".csv,.xlsx"
                className="hidden"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!importFile || importing}
                className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-xl bg-gradient-to-r from-school-navy to-school-blue text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-school-gold" />
                <span>{importing ? 'Importing Students...' : 'Import Into Database'}</span>
              </button>
            </div>
          </form>

          {importResult && (
            <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Import Summary</span>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-2">
                <div className="bg-white p-3 rounded-xl border border-emerald-100 text-center">
                  <div className="text-2xl font-bold text-emerald-700">{importResult.created}</div>
                  <div className="text-[11px] uppercase font-semibold text-slate-500">Created</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-emerald-100 text-center">
                  <div className="text-2xl font-bold text-school-blue">{importResult.updated}</div>
                  <div className="text-[11px] uppercase font-semibold text-slate-500">Updated</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-emerald-100 text-center">
                  <div className="text-2xl font-bold text-amber-600">{importResult.skipped}</div>
                  <div className="text-[11px] uppercase font-semibold text-slate-500">Skipped</div>
                </div>
              </div>
              {importResult.errors.length > 0 && (
                <ul className="text-xs text-rose-700 list-disc pl-5 pt-2">
                  {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  // ==================== VIEW 2: FEE MANAGEMENT & DIGITAL RECEIPT ====================
  if (mode === 'fees') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {!selectedFeeStudent ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
                <IndianRupee className="w-4 h-4 text-school-gold-dark" />
                <span>Student Management • Fee Counter</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-school-navy">
                Fee Collection & Digital Receipt Generator
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {sheetUrl && (
                <a
                  href={sheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Open Google Sheet</span>
                </a>
              )}
              <button
                type="button"
                disabled={syncingSheet}
                onClick={async () => {
                  setSyncingSheet(true);
                  try {
                    const res = await syncFeeSheetNow();
                    if (res.spreadsheet_url) setSheetUrl(res.spreadsheet_url);
                    if (selectedFeeStudent) handleFeeLookup();
                    if (res.gsheets_error) {
                      onFeedback('error', `Local CSV synced, but Google Sheet skipped: ${res.gsheets_error}`);
                    } else {
                      onFeedback(
                        'success',
                        `Synced ${res.rows_synced ?? 0} students!${res.updated_from_sheet ? ` Updated Total Fee for ${res.updated_from_sheet} student(s) from Google Sheet.` : ''}`
                      );
                    }
                  } catch (err: any) {
                    onFeedback('error', err.message || 'Sheet sync failed.');
                  } finally {
                    setSyncingSheet(false);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>{syncingSheet ? 'Syncing Sheet...' : 'Sync Google Sheet'}</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleFeeLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Class</label>
              <select
                value={feeSearchClass}
                onChange={(e) => setFeeSearchClass(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option value="All">All Classes</option>
                {availableClasses.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Roll No / Name / Admission No</label>
              <input
                type="text"
                value={feeSearchRoll}
                onChange={(e) => setFeeSearchRoll(e.target.value)}
                placeholder="Enter Roll No (e.g. 101)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 text-school-gold" />
                <span>Find Student</span>
              </button>
            </div>
          </form>

          {feeLookupResults.length > 0 && (
            <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {feeLookupResults.map((st) => {
                return (
                  <div
                    key={st.id}
                    onClick={() => selectFeeStudent(st)}
                    className="px-4 py-3 flex items-center justify-between gap-4 cursor-pointer transition-colors bg-white hover:bg-slate-50 text-school-navy"
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0 text-xs">
                      <span className="font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-school-blue">
                        {st.class_name}{st.section ? ` (${st.section})` : ''}{st.stream ? ` • ${st.stream}` : ''}
                      </span>
                      <span className="font-bold">Roll {st.roll_no}</span>
                      <span className="font-semibold truncate">{st.full_name}</span>
                      <span className="text-slate-500">
                        Adm: {st.admission_no} • Father: {st.father_name || '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs font-bold text-amber-700">
                        {(st.siblings || []).length > 0
                          ? `Family Bal (${getFeeUptoLabel(st)}): ₹${Number(st.family_balance_due ?? st.balance_due ?? 0).toLocaleString('en-IN')}`
                          : `Bal (${getFeeUptoLabel(st)}): ₹${Number(st.balance_due ?? 0).toLocaleString('en-IN')}`}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectFeeStudent(st);
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors bg-school-navy text-white hover:bg-school-blue"
                      >
                        Collect Fee
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        ) : (
          /* Selected Student Fee Entry (Full View — replaces list cleanly) */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden"
          >
            <div className="bg-school-navy text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-school-gold">
                  Fee Collection Counter
                </span>
                <h3 className="font-serif text-lg font-bold">
                  {selectedFeeStudent.full_name} • {selectedFeeStudent.class_name}{selectedFeeStudent.section ? ` (${selectedFeeStudent.section})` : ''}{selectedFeeStudent.stream ? ` • ${selectedFeeStudent.stream}` : ''} • Roll {selectedFeeStudent.roll_no}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeeStudent(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Student List</span>
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-slate-50/50 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Student Summary Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border-2 border-school-gold flex-shrink-0 flex items-center justify-center">
                  {selectedFeeStudent.photo_url ? (
                    <img src={selectedFeeStudent.photo_url} alt={selectedFeeStudent.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <Users className="w-7 h-7 text-slate-400" />
                  )}
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {selectedFeeStudent.class_name}{selectedFeeStudent.section ? ` • Sec ${selectedFeeStudent.section}` : ''}{selectedFeeStudent.stream ? ` • ${selectedFeeStudent.stream}` : ''} • Roll {selectedFeeStudent.roll_no}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-school-navy mt-1">{selectedFeeStudent.full_name}</h3>
                  <p className="text-xs text-slate-500">Father: {selectedFeeStudent.father_name || '—'} • Adm: {selectedFeeStudent.admission_no}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[10px] uppercase font-bold text-slate-500">
                    {(selectedFeeStudent.siblings || []).length > 0 ? 'Family Total' : 'Total Fee'} ({getFeeUptoLabel(selectedFeeStudent)})
                  </div>
                  <div className="text-base font-bold text-school-navy mt-0.5">
                    ₹{((selectedFeeStudent.siblings || []).length > 0
                      ? (selectedFeeStudent.family_total_fee ?? selectedFeeStudent.annual_fee)
                      : selectedFeeStudent.annual_fee
                    ).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/70">
                  <div className="text-[10px] uppercase font-bold text-emerald-700">
                    {(selectedFeeStudent.siblings || []).length > 0 ? 'Family Paid' : 'Paid'}
                  </div>
                  <div className="text-base font-bold text-emerald-700 mt-0.5">
                    ₹{((selectedFeeStudent.siblings || []).length > 0
                      ? (selectedFeeStudent.family_total_paid ?? selectedFeeStudent.total_paid)
                      : selectedFeeStudent.total_paid
                    ).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70">
                  <div className="text-[10px] uppercase font-bold text-amber-800">
                    {(selectedFeeStudent.siblings || []).length > 0 ? 'Family Balance' : 'Balance'} ({getFeeUptoLabel(selectedFeeStudent)})
                  </div>
                  <div className="text-base font-bold text-amber-800 mt-0.5">
                    ₹{((selectedFeeStudent.siblings || []).length > 0
                      ? (selectedFeeStudent.family_balance_due ?? selectedFeeStudent.balance_due)
                      : selectedFeeStudent.balance_due
                    ).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-slate-500 font-semibold">Manual Fee Status:</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                  selectedFeeStudent.fee_status === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : selectedFeeStudent.fee_status === 'Partial'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-200 text-slate-700'
                }`}>
                  {selectedFeeStudent.fee_status || 'Pending'}
                </span>
              </div>

              {/* Linked Siblings & Quick Link Box */}
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2.5 text-xs">
                <div className="flex items-center justify-between font-bold text-school-navy">
                  <span>Siblings / Family Link ({(selectedFeeStudent.siblings || []).length})</span>
                  {(selectedFeeStudent.siblings || []).length > 0 && (
                    <span className="text-amber-800">
                      Family Bal: ₹{(selectedFeeStudent.family_balance_due ?? selectedFeeStudent.balance_due).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <select
                    value={feeSibClass}
                    onChange={(e) => setFeeSibClass(e.target.value)}
                    className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    {availableClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select
                    value={selectedFeeSibId}
                    onChange={(e) => setSelectedFeeSibId(e.target.value)}
                    className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    {feeSibStudents.length === 0 ? (
                      <option value="">No students in {feeSibClass}</option>
                    ) : (
                      feeSibStudents.map((st) => (
                        <option key={st.id} value={String(st.id)}>
                          {st.full_name} (Roll #{st.roll_no})
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={handleLinkFeeSibling}
                    disabled={linkingFeeSib || !selectedFeeSibId}
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-school-navy hover:bg-school-blue text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                  >
                    {linkingFeeSib ? '...' : 'Link'}
                  </button>
                </div>

                {(selectedFeeStudent.siblings || []).map((sb) => (
                  <div key={sb.id} className="flex justify-between items-center text-[11px] text-slate-700 bg-white/80 px-2.5 py-1.5 rounded-lg border border-blue-100">
                    <span><strong>{sb.full_name}</strong> ({sb.class_name} • Roll {sb.roll_no})</span>
                    <button
                      type="button"
                      onClick={() => handleUnlinkFeeSibling(sb.id)}
                      className="text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Unlink
                    </button>
                  </div>
                ))}
              </div>

              {/* Past Receipts for this student */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Previous Receipts</h4>
                {selectedFeeStudent.fee_payments.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No fee payments recorded yet.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {selectedFeeStudent.fee_payments.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                        <div>
                          <span className="font-bold text-school-navy">{p.receipt_no}</span>
                          <span className="text-slate-500 ml-2">{p.payment_date} • {p.payment_mode}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-700">₹{p.amount_paid.toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => setActiveReceipt({ receipt: p, student: selectedFeeStudent })}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-school-gold text-school-blue cursor-pointer"
                            title="View Digital Receipt"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: Collect Fee & Receipt */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-school-navy text-white shadow-sm">
                    Collect Fee & Receipt
                  </span>
                </div>
              </div>

              <form onSubmit={handleCollectFee} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Amount Paid (₹) *</label>
                        {(selectedFeeStudent.siblings || []).length > 0 && (selectedFeeStudent.family_balance_due ?? 0) > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              const conc = parseFloat(feeForm.concession) || 0;
                              const net = Math.max(0, (selectedFeeStudent.family_balance_due ?? 0) - conc);
                              setFeeForm({ ...feeForm, amount_paid: String(net), fee_period: 'Complete Family Fee Settlement' });
                            }}
                            className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                          >
                            Pay Family (₹{Math.max(0, (selectedFeeStudent.family_balance_due ?? 0) - (parseFloat(feeForm.concession) || 0)).toLocaleString()})
                          </button>
                        ) : selectedFeeStudent.balance_due > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const conc = parseFloat(feeForm.concession) || 0;
                              const net = Math.max(0, selectedFeeStudent.balance_due - conc);
                              setFeeForm({ ...feeForm, amount_paid: String(net), fee_period: 'Complete Fee Settlement' });
                            }}
                            className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                          >
                            Pay Complete (₹{Math.max(0, selectedFeeStudent.balance_due - (parseFloat(feeForm.concession) || 0)).toLocaleString()})
                          </button>
                        )}
                      </div>
                      <input
                        type="number"
                        required
                        min="1"
                        step="0.01"
                        value={feeForm.amount_paid}
                        onChange={(e) => setFeeForm({ ...feeForm, amount_paid: e.target.value })}
                        placeholder="e.g. 6000"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Payment Mode *</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Cash', icon: Banknote },
                          { label: 'UPI', icon: Smartphone },
                          { label: 'Bank Transfer', icon: CreditCard },
                        ].map((m) => {
                          const Icon = m.icon;
                          return (
                            <button
                              key={m.label}
                              type="button"
                              onClick={() => setFeeForm({ ...feeForm, payment_mode: m.label })}
                              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                feeForm.payment_mode === m.label
                                  ? 'bg-school-navy text-white border-school-navy shadow-sm'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-school-gold'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{m.label === 'Bank Transfer' ? 'Bank' : m.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1.5">Concession / Discount (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={feeForm.concession}
                        onChange={(e) => setFeeForm({ ...feeForm, concession: e.target.value })}
                        placeholder="0"
                        className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Concession Reason (Optional)</label>
                      <input
                        type="text"
                        value={feeForm.concession_note}
                        onChange={(e) => setFeeForm({ ...feeForm, concession_note: e.target.value })}
                        placeholder="e.g. Sibling / Scholarship"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Fee Period / Head</label>
                      <input
                        type="text"
                        value={feeForm.fee_period}
                        onChange={(e) => setFeeForm({ ...feeForm, fee_period: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Payment Date</label>
                      <input
                        type="date"
                        value={feeForm.payment_date}
                        onChange={(e) => setFeeForm({ ...feeForm, payment_date: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                        Fee / Balance Up To (On Receipt)
                      </label>
                      <input
                        type="text"
                        value={feeForm.fee_upto}
                        onChange={(e) => setFeeForm({ ...feeForm, fee_upto: e.target.value })}
                        placeholder="e.g. Up to Mar 27 or Up to Mar 28"
                        className="w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50/30 text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                        Receipt Number
                      </label>
                      <input
                        type="text"
                        value={feeForm.receipt_no}
                        onChange={(e) => setFeeForm({ ...feeForm, receipt_no: e.target.value })}
                        placeholder="Auto-continues from previous receipt (or type manual no.)"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Remarks (Optional)</label>
                    <input
                      type="text"
                      value={feeForm.remarks}
                      onChange={(e) => setFeeForm({ ...feeForm, remarks: e.target.value })}
                      placeholder="Transaction ID / Cheque No / Note"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  {(selectedFeeStudent.siblings || []).length > 0 && (
                    <label className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applyToFamily}
                        onChange={(e) => setApplyToFamily(e.target.checked)}
                        className="rounded border-emerald-300"
                      />
                      <span>Auto-Sync & Deduct across all linked siblings (mention all brothers/sisters on receipt)</span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={submittingFee}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] rounded-xl bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-gold-glow transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Receipt className="w-4 h-4" />
                    <span>{submittingFee ? 'Generating Receipt...' : 'Save Payment & Generate Digital Receipt'}</span>
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* Recent Fee Receipts Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6">
          <h3 className="font-serif text-lg font-bold text-school-navy mb-4">Recent Fee Receipts</h3>
          {recentReceipts.length === 0 ? (
            <p className="text-xs text-slate-500">No fee receipts generated yet. Search for a student by Class & Roll No above to collect fees.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-3">Receipt No</th>
                    <th className="py-3 px-3">Student</th>
                    <th className="py-3 px-3">Class / Roll</th>
                    <th className="py-3 px-3">Mode</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3 text-right">Amount</th>
                    <th className="py-3 px-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentReceipts.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-bold text-school-navy">{r.receipt_no}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{r.student_name}</td>
                      <td className="py-3 px-3 text-slate-600">{r.class_name} ({r.section}) • {r.roll_no}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-school-blue text-xs font-semibold">{r.payment_mode}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-500">{r.payment_date}</td>
                      <td className="py-3 px-3 text-right font-bold text-emerald-700">₹{Number(r.amount_paid).toLocaleString()}</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setActiveReceipt({
                            receipt: {
                              id: r.id,
                              receipt_no: r.receipt_no,
                              student_id: r.student_id,
                              amount_paid: r.amount_paid,
                              payment_mode: r.payment_mode,
                              fee_period: r.fee_period,
                              payment_date: r.payment_date,
                              remarks: r.remarks,
                              collected_by: r.collected_by,
                            },
                            student: r.student_details || {
                              full_name: r.student_name,
                              class_name: r.class_name,
                              section: r.section,
                              roll_no: r.roll_no,
                              admission_no: r.admission_no,
                              father_name: r.father_name,
                            }
                          })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-school-navy text-white text-xs font-semibold hover:bg-school-blue cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-school-gold" />
                          <span>Print</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Digital Fee Receipt Template Modal */}
        <SiblingConfirmDialog
          candidate={confirmFeeSibCandidate}
          linking={linkingFeeSib}
          onCancel={() => setConfirmFeeSibCandidate(null)}
          onConfirm={confirmAndLinkFeeSibling}
        />

        <AnimatePresence>
          {activeReceipt && (
            <FeeReceiptTemplate
              receipt={activeReceipt.receipt}
              student={activeReceipt.student}
              settings={settings}
              onClose={() => {
                setActiveReceipt(null);
                loadFeeData();
                if (selectedFeeStudent) {
                  lookupStudentsForFee({
                    class_name: selectedFeeStudent.class_name,
                    roll_no: selectedFeeStudent.roll_no,
                  })
                    .then((list) => {
                      const fresh = list.find((s) => s.id === selectedFeeStudent.id);
                      if (fresh) {
                        setSelectedFeeStudent(fresh);
                        setFeeLookupResults((prev) => prev.map((s) => (s.id === fresh.id ? fresh : s)));
                      }
                    })
                    .catch(() => {});
                }
              }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // ==================== VIEW 5: DEDICATED ADD NEW STUDENT TAB ====================
  if (mode === 'add') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="px-6 py-5 bg-school-navy text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-school-gold">
                Student Management • New Admission / Onboarding
              </div>
              <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                Add New Student
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setImportFile(null);
                  setImportResult(null);
                  setImportModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Import Excel / CSV</span>
              </button>
              {addStep === 'details' && (
                <button
                  type="button"
                  onClick={() => {
                    setAddStep('upload');
                    setModalDocuments([]);
                    setLockedFields({ full_name: false, father_name: false, mother_name: false, dob: false });
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                >
                  Upload Different Document
                </button>
              )}
            </div>
          </div>

          {addStep === 'upload' ? (
            <div className="p-6 sm:p-8 space-y-5">
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-school-navy space-y-1">
                <div className="font-bold uppercase tracking-wider text-school-blue">Step 1 of 2 • Document Verification Required</div>
                <p>Upload the student's official document (Aadhaar Card, Birth Certificate, TC, or Marksheet) first. Name, Father's Name, Mother's Name, and DOB will be extracted and locked.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Document Type</label>
                <select
                  value={modalDocType}
                  onChange={(e) => setModalDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Aadhaar Card</option>
                  <option>Birth Certificate</option>
                  <option>Transfer Certificate (TC / SLC)</option>
                  <option>Previous Marksheet</option>
                </select>
              </div>

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-school-gold rounded-2xl p-12 bg-slate-50/80 hover:bg-amber-50/20 transition-all cursor-pointer text-center">
                <div className="w-14 h-14 rounded-2xl bg-school-navy/10 text-school-navy flex items-center justify-center mb-3">
                  <FileText className="w-7 h-7 text-school-blue" />
                </div>
                <p className="text-sm font-bold text-school-navy">
                  {extractingDoc ? 'Uploading & Extracting Details...' : 'Click to Upload Student Document (PDF / Image / DOCX)'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Automatically extracts Name, Father's Name, Mother's Name & DOB
                </p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
                  disabled={extractingDoc}
                  className="hidden"
                  onChange={(e) => handleExtractDocument(e.target.files?.[0])}
                />
              </label>
            </div>
          ) : (
            <form onSubmit={handleSaveStudent} className="p-6 sm:p-8 space-y-5">
              {modalDocuments.length > 0 && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Lock className="w-3.5 h-3.5 text-emerald-700" />
                    Verified Document Attached: {modalDocuments[0].file_name}
                  </span>
                  <span className="text-[11px] font-bold uppercase text-emerald-700">Identity Locked</span>
                </div>
              )}

              {/* Photo Upload */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border-2 border-school-gold flex-shrink-0 flex items-center justify-center">
                  {studentForm.photo_url ? (
                    <img src={studentForm.photo_url} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-7 h-7 text-slate-400" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-school-gold/20 text-school-navy text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingPhoto ? 'Uploading...' : 'Upload Student Photo'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleStudentPhotoUpload(e.target.files?.[0])} />
                  </label>
                  <p className="text-[11px] text-slate-400">JPG, PNG, or WEBP saved directly to server.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Admission No *</label>
                  <input type="text" required value={studentForm.admission_no} onChange={(e) => setStudentForm({ ...studentForm, admission_no: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Roll No *</label>
                  <input type="text" required value={studentForm.roll_no} onChange={(e) => setStudentForm({ ...studentForm, roll_no: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    <span className="inline-flex items-center gap-1">Full Name * {lockedFields.full_name && <Lock className="w-3 h-3 text-amber-600" />}</span>
                  </label>
                  <input type="text" required readOnly={lockedFields.full_name} value={studentForm.full_name} onChange={(e) => setStudentForm({ ...studentForm, full_name: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${lockedFields.full_name ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Class *</label>
                  <select
                    value={studentForm.class_name}
                    onChange={(e) => {
                      const newCls = e.target.value;
                      const rule = classMaster.find((c) => c.class_name === newCls);
                      setStudentForm({
                        ...studentForm,
                        class_name: newCls,
                        monthly_tuition: String(rule?.monthly_fee ?? 0),
                        is_new_admission: ADMISSION_ELIGIBLE_CLASSES.has(newCls) ? studentForm.is_new_admission : false,
                      });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {availableClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Section</label>
                  <input type="text" value={studentForm.section} onChange={(e) => setStudentForm({ ...studentForm, section: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    <span className="inline-flex items-center gap-1">Father's Name {lockedFields.father_name && <Lock className="w-3 h-3 text-amber-600" />}</span>
                  </label>
                  <input type="text" readOnly={lockedFields.father_name} value={studentForm.father_name} onChange={(e) => setStudentForm({ ...studentForm, father_name: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${lockedFields.father_name ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    <span className="inline-flex items-center gap-1">Mother's Name {lockedFields.mother_name && <Lock className="w-3 h-3 text-amber-600" />}</span>
                  </label>
                  <input type="text" readOnly={lockedFields.mother_name} value={studentForm.mother_name} onChange={(e) => setStudentForm({ ...studentForm, mother_name: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${lockedFields.mother_name ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    <span className="inline-flex items-center gap-1">Date of Birth {lockedFields.dob && <Lock className="w-3 h-3 text-amber-600" />}</span>
                  </label>
                  <input type="date" readOnly={lockedFields.dob} value={studentForm.dob} onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${lockedFields.dob ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Parent Phone</label>
                  <input type="text" value={studentForm.phone} onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Address</label>
                  <input type="text" value={studentForm.address} onChange={(e) => setStudentForm({ ...studentForm, address: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>

              {/* Automatic Fee Calculation */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-school-blue">
                  Automatic Fee Calculation (From Fee Structure Master)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {isAdmissionEligible ? (
                    <label className="flex items-center gap-2 text-xs font-semibold text-school-navy cursor-pointer">
                      <input type="checkbox" checked={studentForm.is_new_admission} onChange={(e) => setStudentForm({ ...studentForm, is_new_admission: e.target.checked })} className="rounded border-slate-300" />
                      <span>New Admission (Include Admission Charge)</span>
                    </label>
                  ) : (
                    <div className="text-[11px] text-slate-500 italic flex items-center">
                      No admission charge for {studentForm.class_name} (only Class I, VI, IX, XI)
                    </div>
                  )}
                  <label className="flex items-center gap-2 text-xs font-semibold text-school-navy cursor-pointer">
                    <input type="checkbox" checked={studentForm.uses_transport} onChange={(e) => setStudentForm({ ...studentForm, uses_transport: e.target.checked })} className="rounded border-slate-300" />
                    <span>Uses School Transport (Bus)</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Monthly Tuition Fee (₹/mo × {selectedMonths})</label>
                    <input type="number" min="0" value={studentForm.monthly_tuition} onChange={(e) => setStudentForm({ ...studentForm, monthly_tuition: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Admission Charge (Master Chart • Fixed)</label>
                    <input type="text" readOnly value={`₹${fixedAdmissionCharge.toLocaleString('en-IN')}`} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 text-sm font-semibold cursor-not-allowed" />
                  </div>

                  {studentForm.uses_transport && (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Select Village</label>
                        <select
                          value={studentForm.village_name}
                          onChange={(e) => {
                            const vName = e.target.value;
                            const vil = villages.find((v) => v.village_name === vName);
                            setStudentForm({ ...studentForm, village_name: vName, monthly_transport: String(vil?.monthly_fee ?? 0) });
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="">-- Choose Village --</option>
                          {villages.map((v) => <option key={v.id} value={v.village_name}>{v.village_name} (₹{v.monthly_fee}/mo)</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Monthly Transport Fee (₹/mo × {selectedMonths})</label>
                        <input type="number" min="0" value={studentForm.monthly_transport} onChange={(e) => setStudentForm({ ...studentForm, monthly_transport: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold" />
                      </div>
                    </>
                  )}

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-emerald-700 uppercase mb-1">Concession (₹)</label>
                    <input type="number" min="0" value={studentForm.concession} onChange={(e) => setStudentForm({ ...studentForm, concession: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-sm font-semibold" />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                  <span className="font-semibold text-slate-600">Auto-Calculated Annual Fee:</span>
                  <span className="text-base font-bold text-school-navy">₹{computedModalAutoFee.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button type="submit" className="px-6 py-3 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer">
                  Create Student
                </button>
              </div>
            </form>
          )}
        </div>
        <DeleteConfirmDialog
        student={deleteCandidate}
        deleting={deletingStudent}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={confirmDeleteStudent}
      />

      {importModalElement}
      </motion.div>
    );
  }

  // ==================== VIEW 4: PROFILE MANAGEMENT TAB ====================
  if (mode === 'profiles') {
    if (profileStudent) {
      return (
        <StudentProfileView
          student={profileStudent}
          availableClasses={availableClasses}
          onBack={() => {
            setProfileStudent(null);
            loadDirectory();
          }}
          onUpdated={(updated) => {
            setProfileStudent(updated);
            setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
          }}
          onFeedback={onFeedback}
        />
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
              <UserCheck className="w-4 h-4 text-school-gold-dark" />
              <span>Student Management • Profile & Documents</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Student Profile Management
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any student to edit Aadhaar, parent & father phone numbers, address, photo, and upload official documents.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option value="All">All Classes ({classStats.total})</option>
                {classStats.classes.map((c) => (
                  <option key={c.class_name} value={c.class_name}>
                    {c.class_name} ({c.count})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-8 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student by Name, Roll No, Admission No, or Phone..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-500 border border-slate-200/80">
            Loading student profiles...
          </div>
        ) : filteredDirectoryStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-school-navy">No Students Found</h3>
            <p className="text-xs text-slate-500">Try a different class or search term, or add students in Class-Wise Students.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden divide-y divide-slate-100">
            {filteredDirectoryStudents.map((st) => (
              <div
                key={st.id}
                onClick={() => setProfileStudent(st)}
                className="px-5 py-3.5 hover:bg-slate-50/90 transition-colors flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-school-gold/60 flex-shrink-0 flex items-center justify-center">
                    {st.photo_url ? (
                      <img src={st.photo_url} alt={st.full_name} className="w-full h-full object-cover" />
                    ) : (
                      <Users className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-sm sm:text-base font-bold text-school-navy group-hover:text-school-blue truncate">
                        {st.full_name}
                      </h3>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-school-blue">
                        {st.class_name} ({st.section}) • Roll #{st.roll_no}
                      </span>
                      <span className="text-[11px] text-slate-500">Adm: {st.admission_no}</span>
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      Father: {st.father_name || '—'} • Phone: {st.phone || '—'} • Docs: {(st.documents || []).length}
                    </div>
                  </div>
                </div>
                <span className="px-3.5 py-2 rounded-xl bg-school-navy group-hover:bg-school-blue text-white text-xs font-semibold flex-shrink-0">
                  Open Profile
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  // ==================== VIEW 3: CLASS-WISE STUDENT DIRECTORY ====================
  if (profileStudent) {
    return (
      <StudentProfileView
        student={profileStudent}
        availableClasses={availableClasses}
        onBack={() => {
          setProfileStudent(null);
          loadDirectory();
        }}
        onUpdated={(updated) => {
          setProfileStudent(updated);
          setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        }}
        onFeedback={onFeedback}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
              <UserCheck className="w-4 h-4 text-school-gold-dark" />
              <span>Student Management • Class-Wise Directory</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Students Database ({classStats.total} Total)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={syncingStorage}
              onClick={async () => {
                setSyncingStorage(true);
                try {
                  const res = await syncAllStorageNow();
                  onFeedback(
                    'success',
                    `Local Data/ synced (${res.storage.students_synced} students, ${res.storage.removed_local_orphans} orphan folders cleaned)! Google Drive & Sheet syncing in background.`
                  );
                } catch (err: any) {
                  onFeedback('error', err.message || 'Drive sync failed.');
                } finally {
                  setSyncingStorage(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4 text-school-gold" />
              <span>{syncingStorage ? 'Syncing Drive...' : 'Sync Drive & Folders'}</span>
            </button>
            <button
              type="button"
              disabled={students.length === 0}
              onClick={() => exportStudentsToExcel(sortStudentList(students, sortBy), selectedClass)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export {selectedClass === 'All' ? 'All' : selectedClass} Excel ({students.length})</span>
            </button>
          </div>
        </div>

        {/* Class Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedClass('All')}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedClass === 'All'
                ? 'bg-school-navy text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All ({classStats.total})
          </button>
          {(classStats.pills && classStats.pills.length > 0
            ? classStats.pills
            : classStats.classes.map((c) => ({ key: c.class_name, label: c.class_name, count: c.count }))
          ).map((p) => (
            <button
              key={p.key}
              onClick={() => setSelectedClass(p.key)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedClass === p.key
                  ? 'bg-school-navy text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {p.label} ({p.count})
            </button>
          ))}
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Student Name, Roll No, Admission No, Father's Name, or Phone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 flex-shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as StudentSortOption)}
              className="text-xs font-bold text-school-navy bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="roll_asc">Roll No (Low → High)</option>
              <option value="roll_desc">Roll No (High → Low)</option>
              <option value="name_asc">Name (A → Z)</option>
              <option value="name_desc">Name (Z → A)</option>
              <option value="adm_asc">Admission No (Low → High)</option>
              <option value="adm_desc">Admission No (High → Low)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Student Rows Table */}
      {loading && students.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-500 border border-slate-200/80">
          Loading student records...
        </div>
      ) : filteredDirectoryStudents.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-school-navy">No Students Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Add students individually or use <strong>Import Excel / CSV</strong> in the sidebar to upload a class list.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="w-full overflow-x-auto lg:overflow-x-visible">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3">Student</th>
                  <th className="py-3 px-2">Class</th>
                  <th className="py-3 px-2">Sec</th>
                  <th className="py-3 px-2">Stream</th>
                  <th className="py-3 px-2">Roll No</th>
                  <th className="py-3 px-2">Adm No</th>
                  <th className="py-3 px-2">Phone</th>
                  <th className="py-3 px-2 text-right">Balance</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortStudentList(filteredDirectoryStudents, sortBy).map((st) => {
                  const hasSibs = (st.siblings || []).length > 0;
                  const bal = hasSibs ? (st.family_balance_due ?? st.balance_due) : st.balance_due;
                  return (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-100 border border-school-gold/60 flex-shrink-0 flex items-center justify-center">
                            {st.photo_url ? (
                              <img src={st.photo_url} alt={st.full_name} className="w-full h-full object-cover" />
                            ) : (
                              <Users className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0 max-w-[140px]">
                            <div className="font-bold text-school-navy truncate">{st.full_name}</div>
                            <div className="text-[10px] text-slate-500 truncate">Father: {st.father_name || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-2 py-0.5 rounded-full">
                          {st.class_name}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-700 font-semibold whitespace-nowrap">
                        {st.section || '—'}
                      </td>
                      <td className="py-2.5 px-2 text-purple-700 font-semibold whitespace-nowrap text-[11px]">
                        {st.stream || '—'}
                      </td>
                      <td className="py-2.5 px-2 font-bold text-school-navy whitespace-nowrap">{st.roll_no}</td>
                      <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap">{st.admission_no}</td>
                      <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap">{st.phone || '—'}</td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        <span className={`font-bold ${bal > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                          ₹{bal.toLocaleString('en-IN')}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {hasSibs ? `Family • ${getFeeUptoLabel(st)}` : getFeeUptoLabel(st)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setProfileStudent(st)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-school-navy hover:bg-school-blue text-white text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-school-gold" />
                            <span>Profile</span>
                          </button>
                          <button
                            onClick={() => openEditModal(st)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-school-navy text-xs font-semibold transition-colors cursor-pointer"
                            title="Quick Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(st)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                            title="Delete Student"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DeleteConfirmDialog
        student={deleteCandidate}
        deleting={deletingStudent}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={confirmDeleteStudent}
      />

      {importModalElement}

      {/* Add / Edit Student Modal */}
      <AnimatePresence>
        {studentModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8"
            >
              <div className="px-6 py-4 bg-school-navy text-white flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-white">
                  {editingStudent ? `Edit Student: ${editingStudent.full_name}` : 'Add New Student'}
                </h3>
                <button onClick={() => setStudentModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {addStep === 'upload' && !editingStudent ? (
                <div className="p-6 space-y-5">
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-school-navy space-y-1">
                    <div className="font-bold uppercase tracking-wider text-school-blue">Step 1 of 2 • Document Verification Required</div>
                    <p>Upload the student's official document (Aadhaar Card, Birth Certificate, TC, or Marksheet) first. Name, Father's Name, Mother's Name, and DOB will be extracted automatically (and stay editable).</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Document Type</label>
                    <select
                      value={modalDocType}
                      onChange={(e) => setModalDocType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option>Aadhaar Card</option>
                      <option>Birth Certificate</option>
                      <option>Transfer Certificate (TC / SLC)</option>
                      <option>Previous Marksheet</option>
                    </select>
                  </div>

                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-school-gold rounded-2xl p-10 bg-slate-50/80 hover:bg-amber-50/20 transition-all cursor-pointer text-center">
                    <div className="w-14 h-14 rounded-2xl bg-school-navy/10 text-school-navy flex items-center justify-center mb-3">
                      <FileText className="w-7 h-7 text-school-blue" />
                    </div>
                    <p className="text-sm font-bold text-school-navy">
                      {extractingDoc ? 'Uploading & Extracting Details...' : 'Click to Upload Student Document (PDF / Image / DOCX)'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Automatically reads Name, Father's Name, Mother's Name & DOB
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
                      disabled={extractingDoc}
                      className="hidden"
                      onChange={(e) => handleExtractDocument(e.target.files?.[0])}
                    />
                  </label>
                </div>
              ) : (
              <form onSubmit={handleSaveStudent} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
                {modalDocuments.length > 0 && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Lock className="w-3.5 h-3.5 text-emerald-700" />
                      Verified Document Attached: {modalDocuments[0].file_name}
                    </span>
                    <span className="text-[11px] font-bold uppercase text-emerald-700">Editable</span>
                  </div>
                )}
                {/* Student Photo Upload */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border-2 border-school-gold flex-shrink-0 flex items-center justify-center">
                    {studentForm.photo_url ? (
                      <img src={studentForm.photo_url} alt="Student" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-7 h-7 text-slate-400" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-school-gold/20 text-school-navy text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingPhoto ? 'Uploading...' : 'Upload Student Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleStudentPhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                    <p className="text-[11px] text-slate-400">JPG, PNG, or WEBP saved directly to server.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Admission No *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.admission_no}
                      onChange={(e) => setStudentForm({ ...studentForm, admission_no: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Roll No *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.roll_no}
                      onChange={(e) => setStudentForm({ ...studentForm, roll_no: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                      <span className="inline-flex items-center gap-1">
                        Full Name * {lockedFields.full_name && <Lock className="w-3 h-3 text-amber-600" />}
                      </span>
                    </label>
                    <input
                      type="text"
                      required
                      readOnly={lockedFields.full_name}
                      value={studentForm.full_name}
                      onChange={(e) => setStudentForm({ ...studentForm, full_name: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                        lockedFields.full_name ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Class *</label>
                    <select
                      value={studentForm.class_name}
                      onChange={(e) => {
                        const newCls = e.target.value;
                        const rule = classMaster.find((c) => c.class_name === newCls);
                        setStudentForm({
                          ...studentForm,
                          class_name: newCls,
                          monthly_tuition: String(rule?.monthly_fee ?? 0),
                          is_new_admission: ADMISSION_ELIGIBLE_CLASSES.has(newCls) ? studentForm.is_new_admission : false,
                        });
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {availableClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Section</label>
                    <input
                      type="text"
                      value={studentForm.section}
                      onChange={(e) => setStudentForm({ ...studentForm, section: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                      <span className="inline-flex items-center gap-1">
                        Father's Name {lockedFields.father_name && <Lock className="w-3 h-3 text-amber-600" />}
                      </span>
                    </label>
                    <input
                      type="text"
                      readOnly={lockedFields.father_name}
                      value={studentForm.father_name}
                      onChange={(e) => setStudentForm({ ...studentForm, father_name: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                        lockedFields.father_name ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                      <span className="inline-flex items-center gap-1">
                        Mother's Name {lockedFields.mother_name && <Lock className="w-3 h-3 text-amber-600" />}
                      </span>
                    </label>
                    <input
                      type="text"
                      readOnly={lockedFields.mother_name}
                      value={studentForm.mother_name}
                      onChange={(e) => setStudentForm({ ...studentForm, mother_name: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                        lockedFields.mother_name ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                      <span className="inline-flex items-center gap-1">
                        Date of Birth {lockedFields.dob && <Lock className="w-3 h-3 text-amber-600" />}
                      </span>
                    </label>
                    <input
                      type="date"
                      readOnly={lockedFields.dob}
                      value={studentForm.dob}
                      onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                        lockedFields.dob ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'
                      }`}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Aadhaar Number</label>
                    <input
                      type="text"
                      placeholder="XXXX XXXX XXXX"
                      value={studentForm.aadhaar_no}
                      onChange={(e) => setStudentForm({ ...studentForm, aadhaar_no: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Parent Phone</label>
                    <input
                      type="text"
                      value={studentForm.phone}
                      onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Address</label>
                    <input
                      type="text"
                      value={studentForm.address}
                      onChange={(e) => setStudentForm({ ...studentForm, address: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                {/* Transport, New Admission & Concession Auto-Fee */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-school-blue">
                    Automatic Fee Calculation (From Fee Structure Master)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {isAdmissionEligible ? (
                      <label className="flex items-center gap-2 text-xs font-semibold text-school-navy cursor-pointer">
                        <input
                          type="checkbox"
                          checked={studentForm.is_new_admission}
                          onChange={(e) => setStudentForm({ ...studentForm, is_new_admission: e.target.checked })}
                          className="rounded border-slate-300"
                        />
                        <span>New Admission (Include Admission Charge)</span>
                      </label>
                    ) : (
                      <div className="text-[11px] text-slate-500 italic flex items-center">
                        No admission charge for {studentForm.class_name} (only Class I, VI, IX, XI)
                      </div>
                    )}
                    <label className="flex items-center gap-2 text-xs font-semibold text-school-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={studentForm.uses_transport}
                        onChange={(e) => setStudentForm({ ...studentForm, uses_transport: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      <span>Uses School Transport (Bus)</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Monthly Tuition Fee (₹/mo × {selectedMonths})
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={studentForm.monthly_tuition}
                        onChange={(e) => setStudentForm({ ...studentForm, monthly_tuition: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                        Admission Charge (Master Chart • Fixed)
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={`₹${fixedAdmissionCharge.toLocaleString('en-IN')}`}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 text-sm font-semibold cursor-not-allowed"
                      />
                    </div>

                    {studentForm.uses_transport && (
                      <>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Select Village</label>
                          <select
                            value={studentForm.village_name}
                            onChange={(e) => {
                              const vName = e.target.value;
                              const vil = villages.find((v) => v.village_name === vName);
                              setStudentForm({
                                ...studentForm,
                                village_name: vName,
                                monthly_transport: String(vil?.monthly_fee ?? 0),
                              });
                            }}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                          >
                            <option value="">-- Choose Village --</option>
                            {villages.map((v) => (
                              <option key={v.id} value={v.village_name}>
                                {v.village_name} (₹{v.monthly_fee}/mo)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                            Monthly Transport Fee (₹/mo × {selectedMonths})
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={studentForm.monthly_transport}
                            onChange={(e) => setStudentForm({ ...studentForm, monthly_transport: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                          />
                        </div>
                      </>
                    )}

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-emerald-700 uppercase mb-1">Concession (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={studentForm.concession}
                        onChange={(e) => setStudentForm({ ...studentForm, concession: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                    <span className="font-semibold text-slate-600">Auto-Calculated Annual Fee:</span>
                    <span className="text-base font-bold text-school-navy">₹{computedModalAutoFee.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setStudentModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {editingStudent ? 'Save Changes' : 'Create Student'}
                  </button>
                </div>
              </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
