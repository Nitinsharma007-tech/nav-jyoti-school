import React, { useMemo, useState } from 'react';
import { Award, Medal, Sparkles, Trophy, User } from 'lucide-react';
import { useSchoolSettings } from '../context/SchoolSettingsContext';

export interface AchieverItem {
  id: string;
  name: string;
  class_name: string;
  level: string;
  achievement: string;
  cash_prize?: string;
  year?: string;
  photo_url?: string;
  note?: string;
}

export function parseAchievers(raw?: string): AchieverItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const MeritoriousStudentsPage: React.FC = () => {
  const { settings } = useSchoolSettings();
  const achievers = useMemo(() => parseAchievers(settings.achievers_json), [settings.achievers_json]);
  const [selectedLevel, setSelectedLevel] = useState<string>('All');

  const levels = useMemo(() => {
    const unique = Array.from(new Set(achievers.map((a) => a.level).filter(Boolean)));
    return ['All', ...unique];
  }, [achievers]);

  const filtered = useMemo(() => {
    if (selectedLevel === 'All') return achievers;
    return achievers.filter((a) => a.level === selectedLevel);
  }, [achievers, selectedLevel]);

  return (
    <div className="min-h-screen bg-slate-50/70">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-school-navy via-school-navy to-school-blue text-white py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-school-gold text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" />
            <span>Hall of Excellence • {settings.school_name}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            Meritorious Students &amp; Achievers
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto">
            Honouring our State &amp; District rank holders, board toppers, and cash prize winners.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {levels.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-school-navy text-school-gold shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-school-navy'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-school-gold-dark flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Achievers List Coming Soon
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Our meritorious students, state/district rank holders, and cash prize winners will be showcased here shortly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all overflow-hidden flex flex-col"
              >
                <div className="p-6 flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border-2 border-school-gold flex-shrink-0 flex items-center justify-center shadow-sm">
                    {item.photo_url ? (
                      <img
                        src={item.photo_url}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <User className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.level && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-school-blue text-[10px] font-bold uppercase tracking-wider">
                          <Medal className="w-3 h-3" />
                          {item.level}
                        </span>
                      )}
                      {item.year && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          {item.year}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-lg font-bold text-school-navy leading-snug">
                      {item.name}
                    </h3>
                    {item.class_name && (
                      <p className="text-xs font-semibold text-slate-500">{item.class_name}</p>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-0 space-y-2.5 mt-auto">
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center gap-2 text-school-navy">
                    <Award className="w-4 h-4 text-school-gold-dark flex-shrink-0" />
                    <span className="text-xs font-bold">{item.achievement}</span>
                  </div>

                  {item.cash_prize && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800">
                      <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span className="text-xs font-bold">{item.cash_prize}</span>
                    </div>
                  )}

                  {item.note && (
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">{item.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
