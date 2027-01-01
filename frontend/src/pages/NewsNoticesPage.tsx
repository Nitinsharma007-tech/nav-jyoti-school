import React, { useState, useEffect } from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { defaultNotices } from '../data/defaultData';
import { fetchPublicNotices } from '../services/api';
import { Notice } from '../types';
import { Bell, Search, Calendar, FileText, Pin, ArrowRight, Tag } from 'lucide-react';
import { NoticeModal } from '../components/common/NoticeModal';

export const NewsNoticesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeNotice, setActiveNotice] = useState<Notice | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    fetchPublicNotices().then((data) => {
      if (data !== null) setNotices(data);
      else setNotices(defaultNotices);
    });
  }, []);

  const categories = ['All', 'Academic', 'Admission', 'Event', 'Examination', 'General'];

  const filteredNotices = notices.filter((n) => {
    const matchesCategory = selectedCategory === 'All' || n.category === selectedCategory;
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          n.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <PageBanner
        title="School Notices & Circulars"
        subtitle="Official administrative announcements, academic schedules, and parent notifications."
        breadcrumbs={[{ label: 'News & Notices' }]}
        badge="Official Circulars"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          {/* Search & Filter Controls */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search circulars by keyword..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-school-navy text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Notices List */}
          {filteredNotices.length > 0 ? (
            <div className="space-y-4">
              {filteredNotices.map((notice) => (
                <div
                  key={notice.id}
                  onClick={() => setActiveNotice(notice)}
                  className="group cursor-pointer bg-white rounded-xl p-6 border border-slate-200/80 hover:border-school-gold/60 shadow-xs hover:shadow-card transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-2.5 py-0.5 rounded">
                        {notice.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="w-3.5 h-3.5 text-school-gold" />
                        <span>{notice.published_date}</span>
                      </span>
                      {notice.is_pinned && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          <Pin className="w-3 h-3 rotate-45" />
                          <span>Pinned</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl font-bold text-school-navy group-hover:text-school-blue transition-colors">
                      {notice.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-school-slate-light line-clamp-2 leading-relaxed">
                      {notice.content}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-school-blue group-hover:translate-x-1 transition-transform">
                      <span>View Notice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    {notice.attachment_name && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        <FileText className="w-3 h-3 text-school-blue" />
                        <span>Attachment</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-8">
              <Bell className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h4 className="font-serif font-bold text-lg text-school-navy">No Circulars Found</h4>
              <p className="text-sm text-slate-500 mt-1">
                No notices matched your current search criteria. Try selecting another category.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* Notice Detail Modal */}
      <NoticeModal
        notice={activeNotice}
        onClose={() => setActiveNotice(null)}
      />
    </div>
  );
};
