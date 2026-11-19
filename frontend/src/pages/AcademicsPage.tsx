import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { academicStages } from '../data/defaultData';
import { BookOpen, Check, Calendar, Award, FileText, ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AcademicsPage: React.FC = () => {
  return (
    <div>
      <PageBanner
        title="Academics & Curriculum"
        subtitle="Comprehensive educational stages fostering conceptual depth, critical inquiry, and examination excellence."
        breadcrumbs={[{ label: 'Academics' }]}
        badge="Instructional Excellence"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Introduction Header */}
          <div className="max-w-3xl">
            <span className="text-xs uppercase font-bold tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
              Academic Philosophy
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy mt-2">
              A Structured, Staged Approach to Learning
            </h2>
            <p className="mt-4 text-school-slate text-base leading-relaxed">
              At Nav Jyoti Sr. Sec. School, our academic curriculum is structured systematically across student developmental stages. We focus on establishing solid literacy and numeracy foundations in early childhood, nurturing critical thinking and scientific inquiry in middle grades, and guiding students towards rigorous academic specialization in secondary and senior secondary wings.
            </p>
          </div>

          {/* Detailed Stages Breakdown */}
          <div className="space-y-10">
            {academicStages.map((stage, idx) => (
              <div
                key={stage.id}
                className="bg-slate-50 rounded-2xl p-8 sm:p-10 border border-slate-200/80 hover:border-school-gold/60 shadow-xs transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-slate-200">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-school-gold-dark bg-amber-50 px-3 py-1 rounded border border-amber-200 inline-block mb-2">
                      Stage 0{idx + 1}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">
                      {stage.title}
                    </h3>
                  </div>

                  <Link
                    to="/admissions/enquiry"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-school-navy hover:bg-school-blue text-white text-xs font-semibold uppercase tracking-wider transition-colors self-start"
                  >
                    <span>Enquire for this Grade</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <p className="mt-4 text-school-slate text-sm sm:text-base leading-relaxed">
                  {stage.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                  {/* Subjects */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-school-blue mb-3 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-school-gold" />
                      <span>Subjects Offered</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {stage.subjects.map((sub, sIdx) => (
                        <span key={sIdx} className="px-2.5 py-1 bg-slate-100 text-school-slate text-xs rounded font-medium">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-school-blue mb-3 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-school-gold" />
                      <span>Pedagogical Focus</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-school-slate">
                      {stage.highlights.map((hl, hIdx) => (
                        <li key={hIdx} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Assessment & Evaluation Structure */}
          <div className="bg-school-navy text-white rounded-2xl p-8 sm:p-12 border-t-4 border-school-gold">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <span className="text-xs uppercase font-bold tracking-wider text-school-gold">
                  Continuous Assessment Framework
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                  Assessment, Diagnostics & Parent-Teacher Collaboration
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Academic evaluation at Nav Jyoti is designed to be supportive and diagnostic rather than punitive. We conduct regular periodic unit assessments, term examinations, and classroom observations to identify conceptual gaps early and provide constructive remedial guidance.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <div className="px-3.5 py-2 rounded bg-white/10 border border-white/20 text-xs">
                    <span className="text-school-gold font-bold block">Periodic Tests</span>
                    <span className="text-slate-200 text-[11px]">Regular unit tracking</span>
                  </div>
                  <div className="px-3.5 py-2 rounded bg-white/10 border border-white/20 text-xs">
                    <span className="text-school-gold font-bold block">Term Evaluations</span>
                    <span className="text-slate-200 text-[11px]">Mid-term & Annual Exams</span>
                  </div>
                  <div className="px-3.5 py-2 rounded bg-white/10 border border-white/20 text-xs">
                    <span className="text-school-gold font-bold block">PTM Meetings</span>
                    <span className="text-slate-200 text-[11px]">Direct teacher feedback</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white/10 p-6 rounded-xl border border-white/20 text-center">
                <Calendar className="w-10 h-10 text-school-gold mx-auto mb-3" />
                <h4 className="font-serif font-bold text-lg text-white">Academic Calendar</h4>
                <p className="text-xs text-slate-300 mt-1 mb-4">
                  Schedule of instruction days, examinations, holidays, and celebrations.
                </p>
                <button
                  onClick={() => alert('Official Academic Calendar is updated term-wise. Downloadable PDF will be available through the school administration office.')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-school-gold hover:bg-school-gold-light text-school-navy text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Calendar</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
