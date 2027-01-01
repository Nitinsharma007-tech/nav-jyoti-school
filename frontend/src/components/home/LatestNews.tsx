import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Calendar, ArrowRight, FileText, Pin } from 'lucide-react';
import { Notice } from '../../types';
import { defaultNotices } from '../../data/defaultData';
import { fetchPublicNotices } from '../../services/api';
import { NoticeModal } from '../common/NoticeModal';
import { FadeInReveal, StaggerGrid, StaggerItem } from '../common/MotionPrimitives';

export const LatestNews: React.FC = () => {
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    fetchPublicNotices().then((data) => {
      if (data !== null) setNotices(data.slice(0, 4));
      else setNotices(defaultNotices.slice(0, 4));
    });
  }, []);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <FadeInReveal direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
              <Bell className="w-3.5 h-3.5 text-school-gold" />
              <span>Official Circulars</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy tracking-tight">
              Latest News & Announcements
            </h2>
            <p className="mt-2 text-school-slate text-base">
              Stay informed with official circulars, academic notices, and institutional updates.
            </p>
          </div>

          <Link
            to="/news"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow-md self-start md:self-auto"
          >
            <span>View All Notices</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </FadeInReveal>

        {/* Notices Cards Grid */}
        <StaggerGrid key={notices.map((n) => n.id).join(',')} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {notices.map((notice) => (
            <StaggerItem key={notice.id}>
            <div
              onClick={() => setSelectedNotice(notice)}
              className="h-full group cursor-pointer bg-slate-50/90 hover:bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-school-gold/60 shadow-xs hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-2.5 py-1 rounded-sm">
                    {notice.category}
                  </span>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-school-gold" />
                    <span>{notice.published_date}</span>
                    {notice.is_pinned && (
                      <span className="flex items-center text-rose-600 font-medium">
                        <Pin className="w-3 h-3 rotate-45" />
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-serif text-lg sm:text-xl font-bold text-school-navy group-hover:text-school-blue transition-colors mb-2 leading-snug">
                  {notice.title}
                </h3>

                <p className="text-school-slate-light text-sm line-clamp-2 leading-relaxed">
                  {notice.content}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-school-blue flex items-center gap-1 group-hover:underline">
                  <span>Read Full Notice</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>

                {notice.attachment_name && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                    <FileText className="w-3 h-3 text-school-blue" />
                    <span>Attachment</span>
                  </span>
                )}
              </div>
            </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

      </div>

      {/* Notice Detail Modal */}
      <NoticeModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />
    </section>
  );
};
