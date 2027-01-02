import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Save,
  Upload,
  Camera,
  FileText,
  Trash2,
  ExternalLink,
  User,
  Phone,
  MapPin,
  CreditCard,
  CheckCircle2,
  Users,
  Plus,
  IndianRupee,
  Lock
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  StudentRecord,
  StudentDocumentRecord,
  ClassFeeMasterItem,
  TransportVillageItem,
  extractStudentAadhaarFromDoc,
  getFeeUptoLabel,
  fetchFeeMaster,
  fetchStudents,
  updateStudent,
  uploadFile,
  buildStudentUploadFolder,
  linkStudentSibling,
  unlinkStudentSibling,
} from '../../services/api';
import { SiblingConfirmDialog } from './SiblingConfirmDialog';

interface StudentProfileViewProps {
  student: StudentRecord;
  availableClasses: string[];
  onBack: () => void;
  onUpdated: (updated: StudentRecord) => void;
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

const ADMISSION_ELIGIBLE_CLASSES = new Set(['Nursery', 'LKG', 'UKG', 'Class I', 'Class VI', 'Class IX', 'Class XI', '1st', '6th', '9th', '11th']);

const ROMAN_TO_NUM: Record<string, number> = {
  i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6,
  vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12,
};

function canonicalClassKey(name: string): string {
  const s = (name || '').trim().toLowerCase();
  if (s.startsWith('nursery')) return 'nursery';
  if (s.startsWith('lkg')) return 'lkg';
  if (s.startsWith('ukg')) return 'ukg';
  const mNum = s.match(/^(?:class\s+)?(\d+)(?:st|nd|rd|th)?\b/);
  if (mNum) return `grade_${mNum[1]}`;
  const mRom = s.match(/^(?:class\s+)?(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)\b/);
  if (mRom) return `grade_${ROMAN_TO_NUM[mRom[1]]}`;
  return s;
}

function findClassFeeRule(classes: ClassFeeMasterItem[], className: string): ClassFeeMasterItem | undefined {
  const exact = classes.find((c) => c.class_name === className);
  if (exact) return exact;
  const key = canonicalClassKey(className);
  return classes.find((c) => canonicalClassKey(c.class_name) === key);
}

const DOC_TYPES = [
  'Aadhaar Card',
  'Birth Certificate',
  'Transfer Certificate (TC / SLC)',
  'Previous Marksheet',
  'Caste / Residence Certificate',
  'Passport Photo / ID',
  'Other Document',
];

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  student,
  availableClasses,
  onBack,
  onUpdated,
  onFeedback,
}) => {
  const [classMaster, setClassMaster] = useState<ClassFeeMasterItem[]>([]);
  const [villages, setVillages] = useState<TransportVillageItem[]>([]);
  const [applyCurrentSessionFee, setApplyCurrentSessionFee] = useState<boolean>(
    Boolean(
      (student.tuition_fee || 0) > 0 ||
        (student.transport_fee || 0) > 0 ||
        (student.admission_fee || 0) > 0 ||
        (student.additional_charges || 0) > 0
    )
  );

  const [form, setForm] = useState({
    admission_no: student.admission_no || '',
    roll_no: student.roll_no || '',
    full_name: student.full_name || '',
    class_name: student.class_name || '10th',
    section: student.section || '',
    stream: student.stream || '',
    dob: student.dob || '',
    gender: student.gender || 'Male',
    blood_group: student.blood_group || '',
    category: student.category || '',
    aadhaar_no: student.aadhaar_no || '',
    previous_school: student.previous_school || '',
    father_name: student.father_name || '',
    father_phone: student.father_phone || '',
    mother_name: student.mother_name || '',
    mother_phone: student.mother_phone || '',
    phone: student.phone || '',
    email: student.email || '',
    address: student.address || '',
    photo_url: student.photo_url || '',
    uses_transport: Boolean(student.uses_transport),
    village_name: student.village_name || '',
    is_new_admission: Boolean(student.is_new_admission),
    monthly_tuition: String(student.tuition_fee ? Math.round(student.tuition_fee / 12) : 0),
    monthly_transport: String(student.transport_fee ? Math.round(student.transport_fee / 12) : 0),
    previous_year_debt: String(student.previous_year_debt ?? 0),
    additional_charges: student.additional_charges ? String(student.additional_charges) : '',
    additional_charges_note: student.additional_charges_note || '',
    concession: String(student.concession ?? 0),
    status: student.status || 'Active',
  });

  useEffect(() => {
    fetchFeeMaster()
      .then((m) => {
        setClassMaster(m.classes);
        setVillages(m.villages);
        const clsRule = findClassFeeRule(m.classes, student.class_name);
        const months = clsRule?.annual_months ?? 12;
        setForm((prev) => ({
          ...prev,
          monthly_tuition: String(student.tuition_fee ? Math.round(student.tuition_fee / months) : (clsRule?.monthly_fee ?? 0)),
          monthly_transport: String(student.transport_fee ? Math.round(student.transport_fee / months) : 0),
        }));
      })
      .catch(() => {});
  }, [student]);

  const [documents, setDocuments] = useState<StudentDocumentRecord[]>(student.documents || []);
  const isIdentityLocked = false;
  const [sibClass, setSibClass] = useState(student.class_name || '10th');
  const [sibClassStudents, setSibClassStudents] = useState<StudentRecord[]>([]);
  const [selectedSibId, setSelectedSibId] = useState<string>('');
  const [linkingSib, setLinkingSib] = useState(false);
  const [confirmSibCandidate, setConfirmSibCandidate] = useState<StudentRecord | null>(null);

  useEffect(() => {
    const hasAadhaarDoc = (student.documents || []).some((d) =>
      /aadhaar|aadhar/i.test(`${d.doc_type} ${d.title} ${d.file_name}`)
    );
    if (!student.aadhaar_no && hasAadhaarDoc) {
      extractStudentAadhaarFromDoc(student.id)
        .then((updated) => {
          if (updated.aadhaar_no) {
            setForm((prev) => ({
              ...prev,
              aadhaar_no: updated.aadhaar_no || prev.aadhaar_no,
              dob: prev.dob || updated.dob || '',
              father_name: prev.father_name || updated.father_name || '',
              gender: prev.gender || updated.gender || 'Male',
            }));
            onUpdated(updated);
          }
        })
        .catch(() => {});
    }
  }, [student.id]);

  useEffect(() => {
    fetchStudents({ class_name: sibClass })
      .then((list) => {
        const filtered = list.filter(
          (s) => s.id !== student.id && !(student.siblings || []).some((sb) => sb.id === s.id)
        );
        setSibClassStudents(filtered);
        setSelectedSibId(filtered[0] ? String(filtered[0].id) : '');
      })
      .catch(() => setSibClassStudents([]));
  }, [sibClass, student.id, student.siblings]);
  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [docTitle, setDocTitle] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const folder = buildStudentUploadFolder(form.class_name || student.class_name, form.full_name || student.full_name, form.admission_no || student.admission_no);
      const res = await uploadFile(file, folder);
      setForm((prev) => ({ ...prev, photo_url: res.url }));
      onFeedback('success', 'Student photo uploaded! Click Save Profile to store it.');
    } catch (err: any) {
      onFeedback('error', err.message || 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDocumentUpload = async (file?: File) => {
    if (!file) return;
    setUploadingDoc(true);
    try {
      const folder = buildStudentUploadFolder(form.class_name || student.class_name, form.full_name || student.full_name, form.admission_no || student.admission_no);
      const res = await uploadFile(file, folder);
      const newDoc: StudentDocumentRecord = {
        id: `doc-${Date.now()}`,
        title: docTitle.trim() || docType,
        doc_type: docType,
        url: res.url,
        file_name: res.original_name || file.name,
        uploaded_at: new Date().toISOString().split('T')[0],
      };
      const updatedDocs = [newDoc, ...documents];
      setDocuments(updatedDocs);
      setDocTitle('');
      // Save immediately to student record so document isn't lost
      let saved = await updateStudent(student.id, { documents: updatedDocs });
      if (!form.aadhaar_no.trim() && /aadhaar|aadhar/i.test(`${docType} ${docTitle} ${file.name}`)) {
        try {
          const extractedStudent = await extractStudentAadhaarFromDoc(student.id);
          if (extractedStudent.aadhaar_no) {
            saved = extractedStudent;
            setForm((prev) => ({
              ...prev,
              aadhaar_no: extractedStudent.aadhaar_no || prev.aadhaar_no,
              dob: prev.dob || extractedStudent.dob || '',
              father_name: prev.father_name || extractedStudent.father_name || '',
              gender: prev.gender || extractedStudent.gender || 'Male',
            }));
          }
        } catch {
          // ignore extraction error, document is already saved
        }
      }
      onUpdated(saved);
      onFeedback('success', `${newDoc.title} uploaded and saved to student profile!`);
    } catch (err: any) {
      onFeedback('error', err.message || 'Document upload failed.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleRemoveDocument = async (docId: string) => {
    const updatedDocs = documents.filter((d) => d.id !== docId);
    setDocuments(updatedDocs);
    try {
      const saved = await updateStudent(student.id, { documents: updatedDocs });
      onUpdated(saved);
      onFeedback('success', 'Document removed from profile.');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to remove document.');
    }
  };

  const activeClsRule = findClassFeeRule(classMaster, form.class_name);
  const activeMonths = activeClsRule?.annual_months ?? 12;
  const canonicalFormGrade = canonicalClassKey(form.class_name);
  const isAdmissionEligible =
    ADMISSION_ELIGIBLE_CLASSES.has(form.class_name) ||
    ['nursery', 'grade_1', 'grade_6', 'grade_9', 'grade_11'].includes(canonicalFormGrade);
  const fixedAdmissionFee = (form.is_new_admission && isAdmissionEligible)
    ? (activeClsRule?.admission_charge ?? 0)
    : 0;
  const siblingWithConcession = (student.siblings || []).find((sb) => Number(sb.concession || 0) > 0);
  const effectiveConcession = siblingWithConcession ? 0 : (parseFloat(form.concession) || 0);
  const siblingWithPending = (student.siblings || []).find((sb) => Number(sb.previous_year_debt || 0) > 0);
  const pendingFeeNum = siblingWithPending ? 0 : (parseFloat(form.previous_year_debt) || 0);
  const displayFamilyPendingNum = siblingWithPending
    ? Number(siblingWithPending.previous_year_debt || 0)
    : pendingFeeNum;
  const additionalChargesNum = parseFloat(form.additional_charges) || 0;
  const rawNewSessionFeeNum =
    (parseFloat(form.monthly_tuition) || 0) * activeMonths +
    (form.uses_transport ? (parseFloat(form.monthly_transport) || 0) * activeMonths : 0) +
    fixedAdmissionFee +
    additionalChargesNum;
  const newSessionFeeNum = applyCurrentSessionFee ? rawNewSessionFeeNum : 0;
  const computedProfileTotalFee = Math.max(
    0,
    newSessionFeeNum +
      pendingFeeNum +
      (student.dress_fee || 0) -
      effectiveConcession
  );

  const handleApplyNewSessionFeeToForm = () => {
    const clsRule = findClassFeeRule(classMaster, form.class_name);
    const vil = villages.find((v) => v.village_name === form.village_name);
    setApplyCurrentSessionFee(true);
    setForm((prev) => ({
      ...prev,
      monthly_tuition: String(clsRule?.monthly_fee ?? 0),
      monthly_transport: prev.uses_transport && vil ? String(vil.monthly_fee ?? 0) : prev.monthly_transport,
    }));
  };

  const handleLinkSibling = () => {
    const target = sibClassStudents.find((s) => String(s.id) === selectedSibId);
    if (!target) {
      onFeedback('error', 'Select a student from the list to link.');
      return;
    }
    setConfirmSibCandidate(target);
  };

  const confirmAndLinkSibling = async () => {
    if (!confirmSibCandidate) return;
    const target = confirmSibCandidate;
    setLinkingSib(true);
    try {
      const updated = await linkStudentSibling(student.id, { admission_no: target.admission_no });
      setForm((prev) => ({
        ...prev,
        phone: updated.phone || prev.phone,
        father_phone: updated.father_phone || prev.father_phone,
        mother_phone: updated.mother_phone || prev.mother_phone,
      }));
      onUpdated(updated);
      setConfirmSibCandidate(null);
      onFeedback('success', `${target.full_name} linked & contact numbers synced!`);
    } catch (err: any) {
      onFeedback('error', err.message || 'Sibling not found.');
    } finally {
      setLinkingSib(false);
    }
  };

  const handleUnlinkSibling = async (siblingId: number) => {
    try {
      const updated = await unlinkStudentSibling(student.id, siblingId);
      onUpdated(updated);
      onFeedback('success', 'Sibling unlinked.');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to unlink sibling.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tuitionAnnual = (parseFloat(form.monthly_tuition) || 0) * activeMonths;
      const transportAnnual = form.uses_transport ? (parseFloat(form.monthly_transport) || 0) * activeMonths : 0;
      const saved = await updateStudent(student.id, {
        admission_no: form.admission_no,
        roll_no: form.roll_no,
        full_name: form.full_name,
        class_name: form.class_name,
        section: form.section,
        stream: form.stream,
        dob: form.dob,
        gender: form.gender,
        blood_group: form.blood_group,
        category: form.category,
        aadhaar_no: form.aadhaar_no,
        previous_school: form.previous_school,
        father_name: form.father_name,
        father_phone: form.father_phone,
        mother_name: form.mother_name,
        mother_phone: form.mother_phone,
        phone: form.phone,
        email: form.email,
        address: form.address,
        photo_url: form.photo_url,
        uses_transport: form.uses_transport,
        village_name: form.village_name,
        is_new_admission: form.is_new_admission,
        tuition_fee: applyCurrentSessionFee ? tuitionAnnual : 0,
        transport_fee: applyCurrentSessionFee ? transportAnnual : 0,
        admission_fee: applyCurrentSessionFee ? fixedAdmissionFee : 0,
        additional_charges: applyCurrentSessionFee ? additionalChargesNum : 0,
        additional_charges_note: form.additional_charges_note,
        previous_year_debt: pendingFeeNum,
        concession: effectiveConcession,
        annual_fee: computedProfileTotalFee,
        status: form.status,
        documents,
      });
      onUpdated(saved);
      onFeedback('success', `${saved.full_name}'s complete profile & fees saved!`);
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to save student profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Top Profile Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-school-navy text-xs font-bold uppercase tracking-wider self-start cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Class Directory</span>
          </button>

          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-school-navy to-school-blue hover:from-school-blue hover:to-school-navy text-white font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-school-gold" />
            <span>{saving ? 'Saving Profile...' : 'Save Student Profile'}</span>
          </button>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Student Photo */}
          <div className="relative flex-shrink-0">
            <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-100 border-2 border-school-gold shadow-md flex items-center justify-center">
              {form.photo_url ? (
                <img src={form.photo_url} alt={form.full_name} className="w-full h-full object-cover" />
              ) : (
                <Users className="w-10 h-10 text-slate-400" />
              )}
            </div>
            <label className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-school-gold/25 text-school-navy text-[11px] font-bold cursor-pointer transition-colors">
              <Camera className="w-3.5 h-3.5" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Change Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          {/* Summary Info */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-50 text-school-blue text-xs font-bold">
                {form.class_name}{form.section ? ` • Sec ${form.section}` : ''}
              </span>
              {form.stream && (
                <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold">
                  {form.stream}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-amber-50 text-school-gold-dark text-xs font-bold">
                Roll #{form.roll_no}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                Adm: {form.admission_no}
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">
              {form.full_name || 'Student Profile'}
            </h2>
            <p className="text-xs text-slate-500">
              Father: {form.father_name || '—'} • Father Phone: {form.father_phone || form.phone || '—'} • Aadhaar: {form.aadhaar_no || 'Not Added'}
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 pt-1 text-xs">
              <span>
                {(student.siblings || []).length > 0 ? 'Family Total Fee' : 'Total Fee'} ({getFeeUptoLabel(student)}):{' '}
                <strong className="text-school-navy">
                  ₹{((student.siblings || []).length > 0 ? (student.family_total_fee ?? student.annual_fee) : student.annual_fee).toLocaleString('en-IN')}
                </strong>
              </span>
              <span>
                {(student.siblings || []).length > 0 ? 'Family Paid: ' : 'Paid: '}
                <strong className="text-emerald-700">
                  ₹{((student.siblings || []).length > 0 ? (student.family_total_paid ?? student.total_paid) : student.total_paid).toLocaleString('en-IN')}
                </strong>
              </span>
              <span>
                {(student.siblings || []).length > 0 ? 'Family Balance' : 'Balance'} ({getFeeUptoLabel(student)}):{' '}
                <strong className="text-amber-700">
                  ₹{((student.siblings || []).length > 0 ? (student.family_balance_due ?? student.balance_due) : student.balance_due).toLocaleString('en-IN')}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Forms + Document Vault */}
      <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Personal, Academic, Parent & Address */}
        <div className="lg:col-span-7 space-y-6">
          {/* Personal & Identity */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2 pb-3 border-b border-slate-100">
              <User className="w-4 h-4 text-school-blue" />
              <span>Personal & Academic Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  <span className="inline-flex items-center gap-1">Full Name * {isIdentityLocked && <Lock className="w-3 h-3 text-amber-600" />}</span>
                </label>
                <input required readOnly={isIdentityLocked} type="text" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${isIdentityLocked ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Admission No *</label>
                <input required type="text" value={form.admission_no} onChange={(e) => setForm({ ...form, admission_no: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Class *</label>
                <select
                  value={form.class_name}
                  onChange={(e) => {
                    const newCls = e.target.value;
                    const rule = findClassFeeRule(classMaster, newCls);
                    setForm({
                      ...form,
                      class_name: newCls,
                      monthly_tuition: String(rule?.monthly_fee ?? 0),
                      is_new_admission:
                        ['nursery', 'grade_1', 'grade_6', 'grade_9', 'grade_11'].includes(canonicalClassKey(newCls))
                          ? form.is_new_admission
                          : false,
                    });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {availableClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Section</label>
                  <input type="text" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Roll No *</label>
                  <input required type="text" value={form.roll_no} onChange={(e) => setForm({ ...form, roll_no: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Stream (Class XI / XII or General)</label>
                <select
                  value={form.stream}
                  onChange={(e) => setForm({ ...form, stream: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">— None / General —</option>
                  <option value="Arts">Arts</option>
                  <option value="Commerce">Commerce</option>
                  <option value="N.M./Medical">N.M./Medical</option>
                  <option value="Science (Non-Medical / PCM)">Science (Non-Medical / PCM)</option>
                  <option value="Science (Medical / PCB)">Science (Medical / PCB)</option>
                  <option value="Arts / Humanities">Arts / Humanities</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  <span className="inline-flex items-center gap-1"><CreditCard className="w-3 h-3" /> Aadhaar Number</span>
                </label>
                <input type="text" placeholder="XXXX XXXX XXXX" value={form.aadhaar_no} onChange={(e) => setForm({ ...form, aadhaar_no: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  <span className="inline-flex items-center gap-1">Date of Birth {isIdentityLocked && <Lock className="w-3 h-3 text-amber-600" />}</span>
                </label>
                <input readOnly={isIdentityLocked} type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${isIdentityLocked ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Gender</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Blood Group</label>
                  <input type="text" placeholder="e.g. B+" value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Category</label>
                  <input type="text" placeholder="Gen/OBC/SC" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Previous School Name</label>
                <input type="text" value={form.previous_school} onChange={(e) => setForm({ ...form, previous_school: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>
          </div>

          {/* Upper Fee Dialog: Previous Year / Pending Fee (2026-27) */}
          <div className="bg-amber-50/40 rounded-2xl border border-amber-200/90 shadow-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-amber-200/70">
              <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-amber-600" />
                <span>Previous Year / Pending Fee (2026–27)</span>
              </h3>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Old Balance
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Pending balance from the previous / ongoing session. Fee collections before the new session starts will reduce this amount.
            </p>
            <div>
              <label className="block text-[11px] font-bold text-amber-800 uppercase mb-1">
                Pending Fee Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                disabled={Boolean(siblingWithPending)}
                value={siblingWithPending ? String(siblingWithPending.previous_year_debt ?? 0) : form.previous_year_debt}
                onChange={(e) => setForm({ ...form, previous_year_debt: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold ${
                  siblingWithPending
                    ? 'border-amber-200 bg-amber-100/60 text-amber-900 cursor-not-allowed'
                    : 'border-amber-300 bg-white text-school-navy'
                }`}
              />
              {siblingWithPending && (
                <p className="text-[11px] text-amber-800 mt-1.5 font-medium">
                  Synced from sibling <strong>{siblingWithPending.full_name}</strong> (₹{Number(siblingWithPending.previous_year_debt || 0).toLocaleString('en-IN')}). Locked here so family pending fee is not counted twice.
                </p>
              )}
            </div>
          </div>

          {/* Lower Fee Dialog: Current / New Session Fee (2027-28) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-school-gold-dark" />
                <span>Current Session Fee (2027–28) &amp; Concession</span>
              </h3>
              <button
                type="button"
                onClick={handleApplyNewSessionFeeToForm}
                className="px-3 py-1.5 rounded-lg bg-school-navy hover:bg-school-blue text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                + Apply Master Fee
              </button>
            </div>

            <label className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
              applyCurrentSessionFee
                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={applyCurrentSessionFee}
                  onChange={(e) => setApplyCurrentSessionFee(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-school-navy cursor-pointer"
                />
                <div>
                  <div className="text-xs font-bold">Apply Current Session Fee (2027–28)</div>
                  <div className="text-[11px] opacity-80">
                    {applyCurrentSessionFee
                      ? 'Pending Fee + Current Session Fee will be added to Total Payable.'
                      : 'Unchecked: only Pending Fee is counted as Total Payable.'}
                  </div>
                </div>
              </div>
              <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                applyCurrentSessionFee ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-600'
              }`}>
                {applyCurrentSessionFee ? 'Included' : 'Pending Only'}
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {isAdmissionEligible ? (
                <label className="flex items-center gap-2 text-xs font-semibold text-school-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_new_admission}
                    onChange={(e) => setForm({ ...form, is_new_admission: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>New Admission (Master Admission Fee)</span>
                </label>
              ) : (
                <div className="text-[11px] text-slate-500 italic flex items-center">
                  No admission charge for {form.class_name} (only Class I, VI, IX, XI)
                </div>
              )}
              <label className="flex items-center gap-2 text-xs font-semibold text-school-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.uses_transport}
                  onChange={(e) => setForm({ ...form, uses_transport: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <span>Uses School Transport (Bus)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Monthly Tuition Fee (₹/mo × {activeMonths})
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.monthly_tuition}
                  onChange={(e) => setForm({ ...form, monthly_tuition: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Admission Charge (Master Chart • Fixed)
                </label>
                <input
                  type="text"
                  readOnly
                  value={`₹${fixedAdmissionFee.toLocaleString('en-IN')}`}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 text-sm font-semibold cursor-not-allowed"
                />
              </div>

              {form.uses_transport && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Village</label>
                    <select
                      value={form.village_name}
                      onChange={(e) => {
                        const vName = e.target.value;
                        const vil = villages.find((v) => v.village_name === vName);
                        setForm({
                          ...form,
                          village_name: vName,
                          monthly_transport: String(vil?.monthly_fee ?? 0),
                        });
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Choose Village --</option>
                      {villages.map((v) => (
                        <option key={v.id} value={v.village_name}>{v.village_name} (₹{v.monthly_fee}/mo)</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Monthly Transport Fee (₹/mo × {activeMonths})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.monthly_transport}
                      onChange={(e) => setForm({ ...form, monthly_transport: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Additional Charges (Tie / Belt / Batch ₹)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Leave empty if none"
                  value={form.additional_charges}
                  onChange={(e) => setForm({ ...form, additional_charges: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Additional Charges Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tie, Belt, ID Batch"
                  value={form.additional_charges_note}
                  onChange={(e) => setForm({ ...form, additional_charges_note: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-emerald-700 uppercase mb-1">Concession (₹)</label>
                <input
                  type="number"
                  min="0"
                  disabled={Boolean(siblingWithConcession)}
                  value={siblingWithConcession ? '0' : form.concession}
                  onChange={(e) => setForm({ ...form, concession: e.target.value })}
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                    siblingWithConcession
                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'border-emerald-200 bg-emerald-50/30'
                  }`}
                />
                {siblingWithConcession && (
                  <p className="text-[11px] text-amber-700 mt-1 font-medium">
                    Not applicable: annual concession (₹{Number(siblingWithConcession.concession || 0).toLocaleString('en-IN')}) is already applied on sibling {siblingWithConcession.full_name}.
                  </p>
                )}
              </div>

              <div className="p-3 rounded-xl bg-school-navy text-white space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>
                    {siblingWithPending
                      ? `Pending (on ${siblingWithPending.full_name}): ₹${displayFamilyPendingNum.toLocaleString('en-IN')} + Self New Session: ₹${newSessionFeeNum.toLocaleString('en-IN')}`
                      : `Pending Fee: ₹${pendingFeeNum.toLocaleString('en-IN')} + New Session: ₹${newSessionFeeNum.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-semibold">
                    Total Payable Fee ({applyCurrentSessionFee ? 'Up to Mar 28' : 'Up to Mar 27'}):
                  </span>
                  <span className="text-lg font-bold text-school-gold">₹{computedProfileTotalFee.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Parent, Contact & Address */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2 pb-3 border-b border-slate-100">
              <Phone className="w-4 h-4 text-school-emerald" />
              <span>Parent, Contact & Address Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  <span className="inline-flex items-center gap-1">Father's Name {isIdentityLocked && <Lock className="w-3 h-3 text-amber-600" />}</span>
                </label>
                <input readOnly={isIdentityLocked} type="text" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${isIdentityLocked ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Father's Phone Number</label>
                <input type="text" placeholder="e.g. 98XXXXXXXX" value={form.father_phone} onChange={(e) => setForm({ ...form, father_phone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  <span className="inline-flex items-center gap-1">Mother's Name {isIdentityLocked && <Lock className="w-3 h-3 text-amber-600" />}</span>
                </label>
                <input readOnly={isIdentityLocked} type="text" value={form.mother_name} onChange={(e) => setForm({ ...form, mother_name: e.target.value })} className={`w-full px-3.5 py-2 rounded-xl border text-sm ${isIdentityLocked ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Mother's Phone Number</label>
                <input type="text" placeholder="e.g. 98XXXXXXXX" value={form.mother_phone} onChange={(e) => setForm({ ...form, mother_phone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Primary Contact Number</label>
                <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Email Address</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> Full Residential Address</span>
                </label>
                <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4 text-school-gold" />
                <span>{saving ? 'Saving...' : 'Save All Profile Details'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Siblings Link + Student Documents Vault */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2">
                <Users className="w-4 h-4 text-school-blue" />
                <span>Siblings in School ({(student.siblings || []).length})</span>
              </h3>
              {(student.siblings || []).length > 0 && (
                <span className="text-xs font-bold text-emerald-700">
                  Family Bal: ₹{(student.family_balance_due ?? student.balance_due).toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={sibClass}
                onChange={(e) => setSibClass(e.target.value)}
                className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {availableClasses.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={selectedSibId}
                onChange={(e) => setSelectedSibId(e.target.value)}
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {sibClassStudents.length === 0 ? (
                  <option value="">No students in {sibClass}</option>
                ) : (
                  sibClassStudents.map((st) => (
                    <option key={st.id} value={String(st.id)}>
                      {st.full_name} (Roll #{st.roll_no})
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                onClick={handleLinkSibling}
                disabled={linkingSib || !selectedSibId}
                className="sm:col-span-3 px-3 py-2 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {linkingSib ? '...' : 'Link'}
              </button>
            </div>

            {(student.siblings || []).length > 0 && (
              <div className="space-y-2">
                {(student.siblings || []).map((sb) => (
                  <div key={sb.id} className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/60 border border-blue-200 text-xs">
                    <div>
                      <strong className="text-school-navy">{sb.full_name}</strong>
                      <span className="text-slate-600 ml-2">{sb.class_name} ({sb.section}) • Roll #{sb.roll_no}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnlinkSibling(sb.id)}
                      className="text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Unlink
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
            <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileText className="w-4 h-4 text-school-gold-dark" />
              <span>Student Documents Vault ({documents.length})</span>
            </h3>

            {/* Upload Document Box */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
                >
                  {DOC_TYPES.map((dt) => <option key={dt} value={dt}>{dt}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Document Title (Optional)</label>
                <input
                  type="text"
                  placeholder={`e.g. ${docType}`}
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors">
                {uploadingDoc ? <Upload className="w-4 h-4 animate-bounce" /> : <Plus className="w-4 h-4 text-school-gold" />}
                <span>{uploadingDoc ? 'Uploading Document...' : 'Upload Document (PDF / Image)'}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                  className="hidden"
                  onChange={(e) => handleDocumentUpload(e.target.files?.[0])}
                />
              </label>
            </div>

            {/* Uploaded Documents List */}
            {documents.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">
                No documents uploaded yet. Upload Aadhaar Card, Birth Certificate, TC, or Marksheet above.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-school-gold/60 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-2 py-0.5 rounded">
                        {doc.doc_type}
                      </span>
                      <div className="font-bold text-xs text-school-navy truncate mt-1">{doc.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{doc.file_name} • {doc.uploaded_at}</div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white border border-slate-200 hover:border-school-blue text-school-blue"
                        title="Open / View Document"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRemoveDocument(doc.id)}
                        className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>

      <SiblingConfirmDialog
        candidate={confirmSibCandidate}
        linking={linkingSib}
        onCancel={() => setConfirmSibCandidate(null)}
        onConfirm={confirmAndLinkSibling}
      />
    </motion.div>
  );
};
