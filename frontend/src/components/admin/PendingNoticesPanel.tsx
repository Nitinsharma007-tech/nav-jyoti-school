import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageCircle,
  Users,
  CheckSquare,
  Square,
  Search,
  Send,
  Copy,
  CheckCircle2,
  AlertCircle,
  FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  StudentRecord,
  StudentSortOption,
  sortStudentList,
  fetchStudents,
  fetchStudentClasses,
  fetchWhatsAppAutoConfig,
  sendPendingNoticesAuto,
} from '../../services/api';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

interface PendingNoticesPanelProps {
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

function formatWhatsAppPhone(raw: string): string | null {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  if (digits.length >= 11) return digits;
  return null;
}

export const PendingNoticesPanel: React.FC<PendingNoticesPanelProps> = ({ onFeedback }) => {
  const { settings } = useSchoolSettings();

  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [onlyPending, setOnlyPending] = useState<boolean>(true);
  const [minPendingAmount, setMinPendingAmount] = useState<string>('0');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<StudentSortOption>('roll_asc');
  const [classStats, setClassStats] = useState<{ total: number; classes: { class_name: string; count: number }[] }>({ total: 0, classes: [] });
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sentIds, setSentIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [autoConfig, setAutoConfig] = useState<{ configured: boolean; provider: string }>({ configured: false, provider: 'meta' });
  const [autoSending, setAutoSending] = useState(false);

  const [template, setTemplate] = useState<string>(
    `Dear Parent,\n\nThis is a gentle fee reminder from *{school_name}*.\n\nStudent: *{student_name}*\nClass: *{class_name}* (Roll No: {roll_no})\nPending Fee Balance: *₹{pending_amount}*\n\nKindly deposit the pending fee at the school office or via UPI/Bank at your earliest convenience.\n\nRegards,\nAccounts Office\n{school_name}`
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [clsRes, list] = await Promise.all([
        fetchStudentClasses(),
        fetchStudents({ class_name: selectedClass, search: searchQuery }),
      ]);
      setClassStats(clsRes);
      setStudents(list);
      setSelectedIds([]);
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [selectedClass, searchQuery, onFeedback]);

  useEffect(() => {
    loadData();
    fetchWhatsAppAutoConfig().then(setAutoConfig).catch(() => {});
  }, [loadData]);

  const getPendingAmount = (st: StudentRecord) =>
    (st.siblings || []).length > 0
      ? (st.family_balance_due ?? st.balance_due)
      : st.balance_due;

  const minThreshold = parseFloat(minPendingAmount) || 0;
  const filteredStudents = onlyPending
    ? students.filter((s) => getPendingAmount(s) > minThreshold)
    : students;
  const visibleStudents = sortStudentList(filteredStudents, sortBy);

  const allSelected = visibleStudents.length > 0 && selectedIds.length === visibleStudents.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleStudents.map((s) => s.id));
    }
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const renderMessageForStudent = (st: StudentRecord) => {
    const pending = getPendingAmount(st);
    return template
      .replace(/\{student_name\}/g, st.full_name)
      .replace(/\{class_name\}/g, `${st.class_name} (${st.section})`)
      .replace(/\{roll_no\}/g, st.roll_no)
      .replace(/\{pending_amount\}/g, pending.toLocaleString('en-IN'))
      .replace(/\{school_name\}/g, settings.school_name || 'Nav Jyoti Sr. Sec. School');
  };

  const sendWhatsAppToStudent = (st: StudentRecord) => {
    const primaryRaw = st.phone || st.father_phone || st.mother_phone || '';
    const phone = formatWhatsAppPhone(primaryRaw);
    if (!phone) {
      onFeedback('error', `No valid phone number for ${st.full_name}.`);
      return false;
    }
    const msg = renderMessageForStudent(st);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setSentIds((prev) => (prev.includes(st.id) ? prev : [...prev, st.id]));
    return true;
  };

  const handleSendBulkWhatsApp = () => {
    const selectedStudents = visibleStudents.filter((s) => selectedIds.includes(s.id));
    if (selectedStudents.length === 0) {
      onFeedback('error', 'Select at least one student first.');
      return;
    }
    let opened = 0;
    let skipped = 0;
    selectedStudents.forEach((st, idx) => {
      const phone = formatWhatsAppPhone(st.phone || st.father_phone || st.mother_phone || '');
      if (!phone) {
        skipped += 1;
        return;
      }
      opened += 1;
      setTimeout(() => {
        sendWhatsAppToStudent(st);
      }, idx * 450);
    });
    if (opened > 0) {
      onFeedback(
        'success',
        `Opening WhatsApp for ${opened} student(s)${skipped ? ` (${skipped} skipped: no phone number)` : ''}.`
      );
    } else {
      onFeedback('error', 'None of the selected students have a valid primary phone number.');
    }
  };

  const sendSingleStudent = async (st: StudentRecord) => {
    if (autoConfig.configured) {
      setAutoSending(true);
      try {
        const res = await sendPendingNoticesAuto([st.id], template);
        if (res.sent > 0) {
          setSentIds((prev) => (prev.includes(st.id) ? prev : [...prev, st.id]));
          onFeedback('success', `WhatsApp sent automatically to ${st.full_name}!`);
        } else {
          const errMsg = res.failed_details?.[0]?.error || res.skipped_details?.[0]?.reason || 'Failed to send.';
          onFeedback('error', `${st.full_name}: ${errMsg}`);
        }
      } catch (err: any) {
        onFeedback('error', err.message || 'Auto-send failed.');
      } finally {
        setAutoSending(false);
      }
      return;
    }
    sendWhatsAppToStudent(st);
  };

  const handleBackendAutoSend = async () => {
    if (selectedIds.length === 0) {
      onFeedback('error', 'Select at least one student first.');
      return;
    }
    setAutoSending(true);
    try {
      const res = await sendPendingNoticesAuto(selectedIds, template);
      if (res.sent_ids && res.sent_ids.length > 0) {
        setSentIds((prev) => Array.from(new Set([...prev, ...res.sent_ids])));
      }
      onFeedback(
        res.sent > 0 ? 'success' : 'error',
        `Auto-Send complete: ${res.sent} sent, ${res.failed} failed, ${res.skipped} skipped.`
      );
    } catch (err: any) {
      onFeedback('error', err.message || 'Backend auto-send failed.');
    } finally {
      setAutoSending(false);
    }
  };

  const previewStudent =
    visibleStudents.find((s) => selectedIds.includes(s.id)) || visibleStudents[0] || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header & Template Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <MessageCircle className="w-4 h-4" />
              <span>Fees Management • Pending Fee Notices</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Pending Fee WhatsApp Notice Template
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize the reminder message below. Placeholders: <code>{'{student_name}'}</code>, <code>{'{class_name}'}</code>, <code>{'{roll_no}'}</code>, <code>{'{pending_amount}'}</code>, <code>{'{school_name}'}</code>.
            </p>
          </div>

          <textarea
            rows={7}
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-sans leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
              autoConfig.configured
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              {autoConfig.configured
                ? `Backend Auto-Send Ready (${autoConfig.provider.toUpperCase()})`
                : 'Backend .env not configured — use WhatsApp Web or set WHATSAPP_* in backend/.env'}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleBackendAutoSend}
                disabled={selectedIds.length === 0 || autoSending}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-school-gold" />
                <span>{autoSending ? 'Auto-Sending...' : `Auto-Send via Backend (${selectedIds.length})`}</span>
              </button>
              <button
                type="button"
                onClick={handleSendBulkWhatsApp}
                disabled={selectedIds.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Web ({selectedIds.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live WhatsApp Preview */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2">
                <FileText className="w-4 h-4 text-school-gold-dark" />
                <span>Live Message Preview</span>
              </h3>
              {previewStudent && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(renderMessageForStudent(previewStudent));
                    onFeedback('success', 'Message copied to clipboard!');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-school-blue hover:underline cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              )}
            </div>

            {previewStudent ? (
              <div className="mt-4 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {renderMessageForStudent(previewStudent)}
              </div>
            ) : (
              <p className="mt-6 text-xs text-slate-400 italic text-center">
                Select or load students below to preview the WhatsApp message.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Student Selection Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedClass('All')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedClass === 'All'
                  ? 'bg-school-navy text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Classes ({classStats.total})
            </button>
            {classStats.classes.map((c) => (
              <button
                key={c.class_name}
                onClick={() => setSelectedClass(c.class_name)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedClass === c.class_name
                    ? 'bg-school-navy text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c.class_name} ({c.count})
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-semibold text-school-navy flex-shrink-0">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyPending}
                onChange={(e) => setOnlyPending(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Only Pending &gt; ₹</span>
            </label>
            <input
              type="number"
              min="0"
              disabled={!onlyPending}
              value={minPendingAmount}
              onChange={(e) => setMinPendingAmount(e.target.value)}
              className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-school-navy bg-white disabled:opacity-50"
              aria-label="Minimum pending fee amount"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:flex-1">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student by Name, Roll No, or Phone..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-shrink-0">
              <span className="text-[11px] font-bold uppercase text-slate-500">Sort:</span>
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

          <button
            type="button"
            onClick={toggleSelectAll}
            disabled={visibleStudents.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-school-navy text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {allSelected ? <CheckSquare className="w-4 h-4 text-school-blue" /> : <Square className="w-4 h-4 text-slate-400" />}
            <span>{allSelected ? 'Deselect All' : `Select All (${visibleStudents.length})`}</span>
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading pending fee records...</div>
        ) : visibleStudents.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-school-navy">No Pending Fee Students Found</h3>
            <p className="text-xs text-slate-500">All students in this selection have cleared their fees.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3 w-10">
                    <button type="button" onClick={toggleSelectAll} className="cursor-pointer">
                      {allSelected ? <CheckSquare className="w-4 h-4 text-school-blue" /> : <Square className="w-4 h-4 text-slate-400" />}
                    </button>
                  </th>
                  <th className="py-3 px-3">Roll No</th>
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3">Class</th>
                  <th className="py-3 px-3">Primary Phone</th>
                  <th className="py-3 px-3 text-right">Pending Fee</th>
                  <th className="py-3 px-3 text-right">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleStudents.map((st) => {
                  const checked = selectedIds.includes(st.id);
                  const pending = getPendingAmount(st);
                  const phoneRaw = st.phone || st.father_phone || st.mother_phone || '';
                  const validWa = Boolean(formatWhatsAppPhone(phoneRaw));
                  const wasSent = sentIds.includes(st.id);

                  return (
                    <tr
                      key={st.id}
                      onClick={() => toggleOne(st.id)}
                      className={`cursor-pointer transition-colors ${checked ? 'bg-emerald-50/60' : 'hover:bg-slate-50/80'}`}
                    >
                      <td className="py-3 px-3">
                        {checked ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                      </td>
                      <td className="py-3 px-3 font-bold text-school-navy">{st.roll_no}</td>
                      <td className="py-3 px-3 font-semibold text-school-navy">
                        {st.full_name}
                        {(st.siblings || []).length > 0 && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-school-blue font-bold">
                            Family
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{st.class_name} ({st.section})</td>
                      <td className="py-3 px-3 text-slate-600">
                        {phoneRaw || <span className="text-rose-500 inline-flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> Missing</span>}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-amber-700">
                        ₹{pending.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          disabled={!validWa || autoSending}
                          onClick={() => sendSingleStudent(st)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-40 ${
                            wasSent
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {wasSent ? <CheckCircle2 className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" />}
                          <span>{wasSent ? 'Sent' : 'Send'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};
