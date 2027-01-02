import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowUpRight,
  Trash2,
  Users,
  CheckSquare,
  Square,
  GraduationCap,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  StudentRecord,
  StudentSortOption,
  sortStudentList,
  exportStudentsToExcel,
  fetchStudents,
  fetchStudentClasses,
  bulkPromoteStudents,
  bulkDeleteStudents,
  applyNewSessionFees,
} from '../../services/api';

interface ClassManagementPanelProps {
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

const CLASS_ORDER = [
  'Nursery', 'L.K.G', 'U.K.G',
  '1st', '2nd', '3rd', '4th', '5th',
  '6th', '7th', '8th', '9th', '10th',
  '11th', '12th', 'Alumni'
];

function getNextClass(current: string): string {
  const idx = CLASS_ORDER.indexOf(current);
  if (idx >= 0 && idx < CLASS_ORDER.length - 1) {
    return CLASS_ORDER[idx + 1];
  }
  return 'Alumni';
}

export const ClassManagementPanel: React.FC<ClassManagementPanelProps> = ({ onFeedback }) => {
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [targetClass, setTargetClass] = useState<string>('Nursery');
  const [carryForwardDebt, setCarryForwardDebt] = useState<boolean>(true);
  const [totalStudents, setTotalStudents] = useState<number>(0);
  const [classStats, setClassStats] = useState<{ class_name: string; count: number }[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [sortBy, setSortBy] = useState<StudentSortOption>('roll_asc');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [clsRes, list] = await Promise.all([
        fetchStudentClasses(),
        fetchStudents({ class_name: selectedClass }),
      ]);
      setClassStats(clsRes.classes);
      setTotalStudents(clsRes.total ?? clsRes.classes.reduce((acc, c) => acc + c.count, 0));
      setStudents(list);
      setSelectedIds([]);
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to load class students.');
    } finally {
      setLoading(false);
    }
  }, [selectedClass, onFeedback]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setTargetClass(getNextClass(selectedClass));
  }, [selectedClass]);

  const allSelected = students.length > 0 && selectedIds.length === students.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(students.map((s) => s.id));
    }
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePromoteSelected = async () => {
    if (selectedIds.length === 0) {
      onFeedback('error', 'Select at least one student to promote.');
      return;
    }
    if (targetClass === selectedClass) {
      onFeedback('error', 'Target class must be different from current class.');
      return;
    }
    if (!window.confirm(`Promote ${selectedIds.length} student(s) from ${selectedClass} to ${targetClass}?`)) {
      return;
    }
    setProcessing(true);
    try {
      const res = await bulkPromoteStudents(selectedIds, targetClass, carryForwardDebt);
      onFeedback('success', `Promoted ${res.promoted} student(s) to ${res.target_class}!`);
      loadData();
    } catch (err: any) {
      onFeedback('error', err.message || 'Promotion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleApplySessionFees = async () => {
    if (selectedIds.length === 0) {
      onFeedback('error', 'Select at least one student to apply new session fees.');
      return;
    }
    if (!window.confirm(`Apply new session master fees (on top of existing Pending Fee) for ${selectedIds.length} selected student(s) in ${selectedClass}?`)) {
      return;
    }
    setProcessing(true);
    try {
      const res = await applyNewSessionFees(selectedIds);
      onFeedback('success', `Applied new session fees to ${res.applied} student(s)${res.skipped_already_applied ? ` (${res.skipped_already_applied} already had session fees)` : ''}!`);
      loadData();
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to apply new session fees.');
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      onFeedback('error', 'Select at least one student to delete.');
      return;
    }
    if (!window.confirm(`PERMANENTLY DELETE ${selectedIds.length} selected student(s) from ${selectedClass}? This also deletes their fee receipts.`)) {
      return;
    }
    setProcessing(true);
    try {
      const res = await bulkDeleteStudents(selectedIds);
      onFeedback('success', `Deleted ${res.deleted} student(s) from ${selectedClass}.`);
      loadData();
    } catch (err: any) {
      onFeedback('error', err.message || 'Bulk delete failed.');
    } finally {
      setProcessing(false);
    }
  };

  const availableClasses =
    classStats.length > 0
      ? classStats.map((c) => c.class_name)
      : CLASS_ORDER.filter((c) => c !== 'Alumni');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header & Class Selector */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
              <GraduationCap className="w-4 h-4 text-school-gold-dark" />
              <span>Student Management • End-of-Session Operations</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Class Management & Session Upgrade
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select all or specific students in a class to promote them to the next class at session end, or bulk-delete students.
            </p>
          </div>
          <button
            type="button"
            disabled={students.length === 0}
            onClick={() => exportStudentsToExcel(sortStudentList(students, sortBy), selectedClass)}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer disabled:opacity-50 flex-shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export {selectedClass} Excel ({students.length})</span>
          </button>
        </div>

        {/* Class Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedClass('All')}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedClass === 'All'
                ? 'bg-school-navy text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Students ({totalStudents || students.length})
          </button>
          {availableClasses.map((cls) => {
            const count = classStats.find((c) => c.class_name === cls)?.count || 0;
            return (
              <button
                key={cls}
                onClick={() => setSelectedClass(cls)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedClass === cls
                    ? 'bg-school-navy text-white shadow-sm'
                    : count > 0
                    ? 'bg-blue-50 text-school-blue hover:bg-blue-100'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {cls} ({count})
              </button>
            );
          })}
        </div>

        {/* Bulk Action Bar */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleSelectAll}
              disabled={students.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-school-navy text-school-navy text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {allSelected ? <CheckSquare className="w-4 h-4 text-school-blue" /> : <Square className="w-4 h-4 text-slate-400" />}
              <span>{allSelected ? 'Deselect All' : `Select All (${students.length})`}</span>
            </button>
            <span className="text-xs font-semibold text-slate-600">
              {selectedIds.length} selected
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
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
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold uppercase text-slate-500">Promote To:</span>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="text-xs font-bold text-school-navy bg-transparent focus:outline-none"
              >
                {CLASS_ORDER.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={carryForwardDebt}
                onChange={(e) => setCarryForwardDebt(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Carry forward unpaid fee</span>
            </label>

            <button
              type="button"
              onClick={handlePromoteSelected}
              disabled={processing || selectedIds.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-school-navy to-school-blue text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer disabled:opacity-50"
            >
              <ArrowUpRight className="w-4 h-4 text-school-gold" />
              <span>Promote Selected</span>
            </button>

            <button
              type="button"
              onClick={handleApplySessionFees}
              disabled={processing || selectedIds.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer disabled:opacity-50"
            >
              <GraduationCap className="w-4 h-4 text-school-gold" />
              <span>Apply New Session Fees</span>
            </button>

            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={processing || selectedIds.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Selected</span>
            </button>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading {selectedClass} students...</div>
        ) : students.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-school-navy">No Students in {selectedClass}</h3>
            <p className="text-xs text-slate-500">Select another class pill above or add students in Class-Wise Students.</p>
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
                  <th className="py-3 px-3">Admission No</th>
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3">Father's Name</th>
                  <th className="py-3 px-3">Phone</th>
                  <th className="py-3 px-3 text-right">Annual Fee</th>
                  <th className="py-3 px-3 text-right">Unpaid Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortStudentList(students, sortBy).map((st) => {
                  const checked = selectedIds.includes(st.id);
                  return (
                    <tr
                      key={st.id}
                      onClick={() => toggleOne(st.id)}
                      className={`cursor-pointer transition-colors ${checked ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'}`}
                    >
                      <td className="py-3 px-3">
                        {checked ? <CheckSquare className="w-4 h-4 text-school-blue" /> : <Square className="w-4 h-4 text-slate-400" />}
                      </td>
                      <td className="py-3 px-3 font-bold text-school-navy">{st.roll_no}</td>
                      <td className="py-3 px-3 text-slate-600">{st.admission_no}</td>
                      <td className="py-3 px-3 font-semibold text-school-navy">{st.full_name}</td>
                      <td className="py-3 px-3 text-slate-600">{st.father_name || '—'}</td>
                      <td className="py-3 px-3 text-slate-600">{st.phone || '—'}</td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700">
                        ₹{((st.siblings || []).length > 0 ? (st.family_total_fee ?? st.annual_fee) : st.annual_fee).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className={`font-bold ${
                          ((st.siblings || []).length > 0 ? (st.family_balance_due ?? st.balance_due) : st.balance_due) > 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}>
                          ₹{((st.siblings || []).length > 0 ? (st.family_balance_due ?? st.balance_due) : st.balance_due).toLocaleString('en-IN')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {selectedIds.length > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <span>
              <strong>{selectedIds.length} student(s)</strong> selected in {selectedClass}. Use <strong>Promote Selected</strong> for end-of-session class upgrade or <strong>Delete Selected</strong> to remove them.
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};
