import React from 'react';
import { Trash2, Users, Phone, AlertTriangle, X } from 'lucide-react';
import { StudentRecord } from '../../services/api';

interface DeleteConfirmDialogProps {
  student: StudentRecord | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  student,
  deleting,
  onCancel,
  onConfirm,
}) => {
  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden"
      >
        <div className="bg-rose-700 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-300 flex-shrink-0" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-100">
                Permanent Action
              </span>
              <h3 className="font-serif text-lg font-bold">Confirm Delete Student</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border-2 border-rose-200 flex-shrink-0 flex items-center justify-center">
              {student.photo_url ? (
                <img src={student.photo_url} alt={student.full_name} className="w-full h-full object-cover" />
              ) : (
                <Users className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <h4 className="font-serif text-xl font-bold text-school-navy">{student.full_name}</h4>
              <div className="text-xs font-semibold text-school-blue">
                {student.class_name}
                {student.section ? ` • Sec ${student.section}` : ''}
                {student.stream ? ` • ${student.stream}` : ''} • Roll #{student.roll_no}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Adm No: {student.admission_no}</div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Father's Name</span>
              <strong className="text-school-navy">{student.father_name || '—'}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Phone className="w-3 h-3" /> Contact No
              </span>
              <strong className="text-school-navy">{student.father_phone || student.phone || '—'}</strong>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-slate-200">
              <span className="text-slate-500">Balance Due</span>
              <strong className="text-amber-700">₹{Number(student.balance_due ?? 0).toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5 font-medium">
            This will remove the student and their payment records from the database. Saved HTML receipts in Google Drive remain archived.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={onConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              <span>{deleting ? 'Deleting...' : 'Delete Student'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
