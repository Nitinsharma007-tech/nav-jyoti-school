import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check } from 'lucide-react';
import { academicStages } from '../../data/defaultData';
import { FadeInReveal, StaggerGrid, StaggerItem } from '../common/MotionPrimitives';

export const AcademicsPreview: React.FC = () => {
  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <FadeInReveal direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider mb-3">
              <BookOpen className="w-3.5 h-3.5 text-school-blue" />
              <span>Academic Curriculum</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy tracking-tight">
              Educational Wings & Pathways
            </h2>
            <p className="mt-2 text-school-slate text-base max-w-2xl">
              From foundational primary discovery to specialized senior secondary subject streams.
            </p>
          </div>

          <Link
            to="/academics"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow-md self-start md:self-auto"
          >
            <span>Full Academic Overview</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </FadeInReveal>

        {/* 4 Stage Cards Grid */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {academicStages.map((stage) => (
            <StaggerItem key={stage.id}>
            <div
              className="h-full bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1 border border-slate-200/80 hover:border-school-gold/50 p-6 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-2.5 py-1 rounded-sm inline-block mb-3">
                  {stage.title.split('(')[1]?.replace(')', '') || 'Wing'}
                </span>

                <h3 className="font-serif text-xl font-bold text-school-navy mb-2">
                  {stage.title.split('(')[0]}
                </h3>

                <p className="text-xs text-school-slate-light leading-relaxed mb-4">
                  {stage.description}
                </p>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 mb-2">
                    Key Highlights:
                  </p>
                  <ul className="space-y-1.5 text-xs text-school-slate">
                    {stage.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  to="/academics"
                  className="text-xs font-bold text-school-blue hover:text-school-navy flex items-center gap-1 group"
                >
                  <span>Explore Stage Details</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

      </div>
    </section>
  );
};
