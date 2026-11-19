import React from 'react';
import { X, Calendar, Tag, FileText, Download, CheckCircle2 } from 'lucide-react';
import { Notice } from '../../types';

interface NoticeModalProps {
  notice: Notice | null;
  onClose: () => void;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({ notice, onClose }) => {
  if (!notice) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-school-navy text-white p-5 flex justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-school-gold text-school-navy">
                {notice.category}
              </span>
              {notice.is_pinned && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-rose-500/80 text-white">
                  Important
                </span>
              )}
            </div>
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-white">
              {notice.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-md transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-4 text-xs text-school-slate-muted border-b border-slate-100 pb-3">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-school-gold" />
              <span>Published: {notice.published_date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-school-gold" />
              <span>Category: {notice.category}</span>
            </div>
          </div>

          <div className="text-school-slate text-sm sm:text-base leading-relaxed whitespace-pre-line py-2">
            {notice.content}
          </div>

          {/* Attachment Box if any */}
          {notice.attachment_name && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4 mt-4">
              <div className="flex items-center gap-3">
                <FileText className="w-7 h-7 text-school-blue" />
                <div>
                  <p className="text-xs font-bold text-school-navy">{notice.attachment_name}</p>
                  <p className="text-[11px] text-slate-500">Official Circular Attachment</p>
                </div>
              </div>
              <button 
                onClick={() => alert(`Downloading circular document: ${notice.attachment_name}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-school-navy hover:bg-school-blue text-white text-xs font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span className="flex items-center gap-1 text-emerald-600 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified School Notice
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
