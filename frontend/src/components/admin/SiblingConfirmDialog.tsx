import React from 'react';
import { Users, Phone, MapPin, CheckCircle2, X } from 'lucide-react';
import { StudentRecord } from '../../services/api';

interface SiblingConfirmDialogProps {
  candidate: StudentRecord | null;
  linking: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const SiblingConfirmDialog: React.FC<SiblingConfirmDialogProps> = ({
  candidate,
  linking,
  onCancel,
  onConfirm,
}) => {
  if (!candidate) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden"
      >
        <div className="bg-school-navy text-white px-5 py-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-school-gold">
              Verify Sibling Details
            </span>
            <h3 className="font-serif text-lg font-bold">Confirm Family Link</h3>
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
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border-2 border-school-gold flex-shrink-0 flex items-center justify-center">
              {candidate.photo_url ? (
                <img src={candidate.photo_url} alt={candidate.full_name} className="w-full h-full object-cover" />
              ) : (
                <Users className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <h4 className="font-serif text-xl font-bold text-school-navy">{candidate.full_name}</h4>
              <div className="text-xs font-semibold text-school-blue">
                {candidate.class_name}
                {candidate.section ? ` • Sec ${candidate.section}` : ''}
                {candidate.stream ? ` • ${candidate.stream}` : ''} • Roll #{candidate.roll_no}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Adm No: {candidate.admission_no}</div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Father's Name</span>
              <strong className="text-school-navy">{candidate.father_name || '—'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mother's Name</span>
              <strong className="text-school-navy">{candidate.mother_name || '—'}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Phone className="w-3 h-3" /> Contact No
              </span>
              <strong className="text-school-navy">{candidate.father_phone || candidate.phone || '—'}</strong>
            </div>
            {candidate.address && (
              <div className="flex justify-between items-start gap-3">
                <span className="text-slate-500 inline-flex items-center gap-1 flex-shrink-0">
                  <MapPin className="w-3 h-3" /> Address
                </span>
                <span className="text-school-navy font-medium text-right">{candidate.address}</span>
              </div>
            )}
            <div className="flex justify-between pt-1.5 border-t border-slate-200">
              <span className="text-slate-500">Individual Balance</span>
              <strong className="text-amber-700">₹{Number(candidate.balance_due ?? 0).toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Linking will combine their family fee ledger and sync contact numbers across both sibling profiles.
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
              disabled={linking}
              onClick={onConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4 text-school-gold" />
              <span>{linking ? 'Linking...' : 'Confirm & Link Sibling'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
