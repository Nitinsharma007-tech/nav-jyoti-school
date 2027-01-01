import React from 'react';
import { Calendar, Download, ExternalLink, FileText } from 'lucide-react';
import { useSchoolSettings } from '../context/SchoolSettingsContext';

export const AnnualCalendarPage: React.FC = () => {
  const { settings } = useSchoolSettings();
  const pdfUrl = (settings.annual_calendar_pdf_url || '').trim();

  return (
    <div className="min-h-screen bg-slate-50/70">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-school-navy via-school-navy to-school-blue text-white py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-school-gold text-xs font-bold uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            <span>Academic Session {settings.academic_year || '2026 - 2027'}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            Annual Academic Calendar
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto">
            Official schedule of academic terms, examinations, holidays, and co-curricular activities at {settings.school_name}.
          </p>
        </div>
      </section>

      {/* Calendar PDF Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {pdfUrl ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-school-blue" />
                <div>
                  <h2 className="font-serif text-lg font-bold text-school-navy">
                    Annual Calendar ({settings.academic_year || 'Current Session'})
                  </h2>
                  <p className="text-xs text-slate-500">Official School Calendar PDF</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-school-navy text-school-navy text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in New Tab</span>
                </a>
                <a
                  href={pdfUrl}
                  download={`Annual_Calendar_${(settings.academic_year || 'Session').replace(/\s+/g, '_')}.pdf`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-school-gold" />
                  <span>Download PDF</span>
                </a>
              </div>
            </div>
            <div className="w-full h-[78vh] min-h-[540px] bg-slate-100">
              <iframe
                title="Annual Academic Calendar PDF"
                src={pdfUrl}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-school-gold-dark flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Annual Calendar Coming Soon
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              The Annual Academic Calendar PDF for {settings.academic_year || 'the current session'} has not been uploaded yet. Please check back shortly or contact the school office.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
