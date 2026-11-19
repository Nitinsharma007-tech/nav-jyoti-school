import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Award, Compass, HeartHandshake } from 'lucide-react';
import { defaultSettings } from '../../data/defaultData';

export const WelcomeSection: React.FC = () => {
  return (
    <section className="py-16 sm:py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Text Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider">
              <span>Established Educational Institution</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight leading-tight">
              Welcome to <br className="hidden sm:inline" />
              <span className="text-school-blue">{defaultSettings.school_name}</span>
            </h2>

            <p className="text-base sm:text-lg text-school-slate leading-relaxed">
              Located in the heart of Samalkha, Karnal, Nav Jyoti Sr. Sec. School stands as a dedicated center for holistic student development, academic achievement, and ethical grounding. We strive to provide a positive, intellectually invigorating campus where every child is respected, inspired, and guided towards purposeful adulthood.
            </p>

            <p className="text-sm sm:text-base text-school-slate-light leading-relaxed">
              Our educational framework balances rigorous academic syllabi with character-building activities. Through interactive pedagogical approaches, regular performance mentorship, and strong moral principles, we prepare young minds to meet real-world challenges with self-assurance and integrity.
            </p>

            {/* Core Institutional Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Conceptual Mastery</h4>
                  <p className="text-xs text-school-slate-muted">Focus on deep foundational understanding rather than rote learning.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Character & Discipline</h4>
                  <p className="text-xs text-school-slate-muted">Instilling respect, civic consciousness, and mutual accountability.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Continuous Mentorship</h4>
                  <p className="text-xs text-school-slate-muted">Regular teacher feedback and supportive student attention.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-school-navy text-sm">Safe & Supportive Wing</h4>
                  <p className="text-xs text-school-slate-muted">A secure and disciplined environment for uninterrupted study.</p>
                </div>
              </div>
            </div>

            {/* Read More Action */}
            <div className="pt-4 flex items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-school-navy hover:bg-school-blue text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg"
              >
                <span>Read More About Our School</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/vision-mission"
                className="text-school-blue hover:text-school-navy text-sm font-semibold underline underline-offset-4 decoration-school-gold transition-colors"
              >
                Our Vision & Mission
              </Link>
            </div>
          </div>

          {/* Right Column: Visual Composition with Badges */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Primary Image */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1000&q=80"
                  alt="Students in classroom"
                  className="w-full h-[440px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-school-navy/60 via-transparent to-transparent"></div>
              </div>

              {/* Floating Badge 1: Location Badge */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 border border-slate-100 flex items-center gap-3.5 max-w-xs">
                <div className="w-12 h-12 rounded-lg bg-school-gold/20 flex items-center justify-center text-school-navy">
                  <Award className="w-6 h-6 text-school-gold-dark" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Serving Karnal Region</p>
                  <p className="text-sm font-bold text-school-navy">Samalkha Campus</p>
                </div>
              </div>

              {/* Floating Badge 2: Academic Session Badge */}
              <div className="absolute -top-6 -right-6 bg-school-navy text-white rounded-xl shadow-xl p-4 border border-school-gold/30 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-school-gold flex items-center justify-center text-school-navy font-bold">
                  <Compass className="w-5 h-5 text-school-navy" />
                </div>
                <div>
                  <p className="text-[11px] text-school-gold font-medium">Session {defaultSettings.academic_year}</p>
                  <p className="text-xs font-bold text-white">Enrollment Underway</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
