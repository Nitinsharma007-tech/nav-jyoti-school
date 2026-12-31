import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ArrowRight, CheckCircle, CalendarCheck, HelpCircle } from 'lucide-react';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';
import { FadeInReveal } from '../common/MotionPrimitives';

export const AdmissionsBanner: React.FC = () => {
  const { settings } = useSchoolSettings();
  return (
    <section className="py-16 sm:py-24 bg-school-navy-dark text-white relative overflow-hidden border-t-4 border-b-4 border-school-gold">
      {/* Real Campus Photo Backdrop with High-Contrast Gradient Scrim */}
      <img
        src="/images/campus/campus-overview-buses.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-school-navy-dark/95 via-school-navy/90 to-school-navy-light/90" />

      {/* Decorative Glow Elements */}
      <div className="absolute right-0 top-0 w-96 h-96 bg-school-gold/15 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      <div className="absolute left-0 bottom-0 w-96 h-96 bg-school-blue/25 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Heading & Process */}
          <FadeInReveal direction="up" className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-school-gold/20 border border-school-gold/40 text-school-gold text-xs font-semibold uppercase tracking-wider">
              <GraduationCap className="w-4 h-4" />
              <span>Admissions {settings.admission_open ? 'Open' : 'Info'} • Academic Year {settings.academic_year}</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
              Begin Your Child’s Journey at Nav Jyoti School
            </h2>

            <p className="text-slate-200 text-base sm:text-lg leading-relaxed">
              We welcome applications for prospective students across primary, middle, secondary, and senior secondary grades in Samalkha. Our admissions cell provides transparent counseling to assist families through every stage.
            </p>

            {/* Step-by-Step Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                <span className="text-school-gold font-serif text-xl font-bold block mb-1">Step 01</span>
                <h4 className="font-bold text-sm text-white">Online Enquiry</h4>
                <p className="text-xs text-slate-300 mt-1">Submit student details via our admission enquiry form.</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                <span className="text-school-gold font-serif text-xl font-bold block mb-1">Step 02</span>
                <h4 className="font-bold text-sm text-white">Office Interaction</h4>
                <p className="text-xs text-slate-300 mt-1">Campus tour, verification of documents, and family counseling.</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                <span className="text-school-gold font-serif text-xl font-bold block mb-1">Step 03</span>
                <h4 className="font-bold text-sm text-white">Enrollment</h4>
                <p className="text-xs text-slate-300 mt-1">Formal registration, student allotment, and orientation welcome.</p>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                to="/admissions/enquiry"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-bold text-sm uppercase tracking-wider shadow-lg hover:shadow-gold-glow transition-all"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Enquire for Admission</span>
              </Link>

              <Link
                to="/admissions/procedure"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-colors"
              >
                <span>Admission Procedure & Docs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeInReveal>

          {/* Right Column: Key Admission Criteria Box */}
          <FadeInReveal direction="left" delay={0.12} className="lg:col-span-5">
            <div className="bg-white text-school-navy rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-100">
              <h3 className="font-serif text-xl font-bold text-school-navy mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
                <span>Admission Desk Information</span>
                <CalendarCheck className="w-5 h-5 text-school-blue" />
              </h3>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-school-navy">Grades Available:</span>
                    <p className="text-slate-600 text-xs">Primary through Senior Secondary Wings</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-school-navy">Mandatory Documents:</span>
                    <p className="text-slate-600 text-xs">Birth certificate, passport photographs, previous school report card / SLC, Aadhaar card copy.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-school-navy">Office Timings for Admissions:</span>
                    <p className="text-slate-600 text-xs">Monday to Saturday: 8:30 AM – 2:00 PM</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-school-navy">Official School Email:</span>
                    <p className="text-slate-600 text-xs break-all">{settings.email}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span>Admissions are granted strictly as per age eligibility and seat availability.</span>
              </div>
            </div>
          </FadeInReveal>

        </div>
      </div>
    </section>
  );
};
