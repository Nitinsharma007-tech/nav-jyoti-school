import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Award, Compass, Camera } from 'lucide-react';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';
import { FadeInReveal } from '../common/MotionPrimitives';

export const WelcomeSection: React.FC = () => {
  const { settings } = useSchoolSettings();
  return (
    <section className="py-16 sm:py-24 bg-school-cream relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Text Content */}
          <FadeInReveal direction="up" className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-school-emerald text-xs font-semibold uppercase tracking-wider">
              <span>Established Educational Institution</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight leading-tight">
              Welcome to <br className="hidden sm:inline" />
              <span className="text-school-blue">{settings.school_name}</span>
            </h2>

            <p className="text-base sm:text-lg text-school-slate leading-relaxed">
              Located in the heart of Samalkha, Karnal, Nav Jyoti Sr. Sec. School stands as a dedicated center for holistic student development, academic achievement, and ethical grounding. We strive to provide a positive, intellectually invigorating campus where every child is respected, inspired, and guided towards purposeful adulthood.
            </p>

            <p className="text-sm sm:text-base text-school-slate-light leading-relaxed">
              Our educational framework balances rigorous academic syllabi with character-building activities. Through interactive pedagogical approaches, regular performance mentorship, and strong moral principles, we prepare young minds to meet real-world challenges with self-assurance and integrity.
            </p>

            {/* Core Institutional Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs hover:shadow-card transition-shadow">
                <CheckCircle2 className="w-5 h-5 text-school-emerald flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Conceptual Mastery</h4>
                  <p className="text-xs text-school-slate-muted mt-0.5">Focus on deep foundational understanding rather than rote learning.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs hover:shadow-card transition-shadow">
                <CheckCircle2 className="w-5 h-5 text-school-emerald flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Character & Discipline</h4>
                  <p className="text-xs text-school-slate-muted mt-0.5">Instilling respect, civic consciousness, and mutual accountability.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs hover:shadow-card transition-shadow">
                <CheckCircle2 className="w-5 h-5 text-school-emerald flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Continuous Mentorship</h4>
                  <p className="text-xs text-school-slate-muted mt-0.5">Regular teacher feedback and supportive student attention.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs hover:shadow-card transition-shadow">
                <CheckCircle2 className="w-5 h-5 text-school-emerald flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Safe & Supportive Wing</h4>
                  <p className="text-xs text-school-slate-muted mt-0.5">A secure and disciplined environment for uninterrupted study.</p>
                </div>
              </div>
            </div>

            {/* Read More Action */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Read More About Our School</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/vision-mission"
                className="text-school-blue hover:text-school-navy text-sm font-semibold underline underline-offset-4 decoration-school-gold transition-colors py-2"
              >
                Our Vision & Mission
              </Link>
            </div>
          </FadeInReveal>

          {/* Right Column: Layered Real Campus Photo Composition */}
          <FadeInReveal direction="left" delay={0.12} className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none pb-8 sm:pb-12">
              
              {/* Primary Campus Photo: Morning Assembly */}
              <div className="relative rounded-2xl overflow-hidden shadow-card-hover border-4 border-white group">
                <img
                  src="/images/campus/campus-assembly.jpg"
                  alt="Morning assembly at Nav Jyoti Sr. Sec. School Samalkha"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-[380px] sm:h-[440px] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-school-navy-dark/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2 text-xs font-medium bg-black/45 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/15">
                    <Camera className="w-3.5 h-3.5 text-school-gold" />
                    <span>Daily Morning Assembly • Samalkha Campus</span>
                  </div>
                </div>
              </div>

              {/* Overlapping Secondary Photo: Aerial Campus Garden */}
              <div className="hidden sm:block absolute -bottom-2 -right-4 w-56 h-40 rounded-xl overflow-hidden shadow-2xl border-4 border-white group">
                <img
                  src="/images/campus/campus-aerial-garden.jpg"
                  alt="Landscaped school garden and building"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 bg-school-navy-dark/80 text-white text-[10px] font-semibold px-2.5 py-1 text-center">
                  Green Campus & Gardens
                </div>
              </div>

              {/* Floating Badge 1: Location Badge */}
              <div className="absolute -bottom-4 left-4 sm:-left-6 bg-white rounded-xl shadow-xl p-3.5 sm:p-4 border border-slate-100 flex items-center gap-3.5 max-w-xs z-10">
                <div className="w-11 h-11 rounded-lg bg-school-gold/20 flex items-center justify-center text-school-navy flex-shrink-0">
                  <Award className="w-6 h-6 text-school-gold-dark" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 font-medium">Serving Karnal Region</p>
                  <p className="text-sm font-bold text-school-navy">Samalkha Campus</p>
                </div>
              </div>

              {/* Floating Badge 2: Academic Session Badge */}
              <div className="absolute -top-5 right-4 sm:-right-4 bg-school-navy text-white rounded-xl shadow-xl p-3.5 border border-school-gold/40 hidden sm:flex items-center gap-3 z-10">
                <div className="w-10 h-10 rounded-lg bg-school-gold flex items-center justify-center text-school-navy font-bold">
                  <Compass className="w-5 h-5 text-school-navy" />
                </div>
                <div>
                  <p className="text-[11px] text-school-gold font-medium">Session {settings.academic_year}</p>
                  <p className="text-xs font-bold text-white">Enrollment Underway</p>
                </div>
              </div>

            </div>
          </FadeInReveal>

        </div>
      </div>
    </section>
  );
};
