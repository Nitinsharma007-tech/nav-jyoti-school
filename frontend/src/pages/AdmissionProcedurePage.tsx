import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { useSchoolSettings } from '../context/SchoolSettingsContext';
import { GraduationCap, CheckCircle2, FileText, ArrowRight, HelpCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdmissionProcedurePage: React.FC = () => {
  const { settings } = useSchoolSettings();
  return (
    <div>
      <PageBanner
        title="Admission Procedure"
        subtitle="Transparent, step-by-step guidelines for enrolling your child at Nav Jyoti Sr. Sec. School."
        breadcrumbs={[
          { label: 'Admissions' },
          { label: 'Admission Procedure' }
        ]}
        badge="Enrolment Guidelines"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Header Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-school-blue bg-white px-3 py-1 rounded shadow-2xs">
                Session {settings.academic_year}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy mt-2">
                Admissions Now Open
              </h2>
              <p className="text-sm text-school-slate mt-1 max-w-xl">
                Registrations are actively accepted across primary, middle, secondary, and senior secondary classes.
              </p>
            </div>

            <Link
              to="/admissions/enquiry"
              className="px-6 py-3 rounded-md bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md flex-shrink-0"
            >
              Fill Online Enquiry Form
            </Link>
          </div>

          {/* 4 Steps Timeline */}
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy mb-8 text-center">
              The 4-Step Enrolment Roadmap
            </h3>

            <div className="space-y-6">
              
              <div className="p-6 sm:p-8 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold font-serif font-bold text-xl flex items-center justify-center flex-shrink-0">
                  01
                </div>
                <div>
                  <h4 className="font-serif font-bold text-xl text-school-navy">Step 1: Submission of Online / Offline Enquiry</h4>
                  <p className="text-sm text-school-slate-light mt-1 leading-relaxed">
                    Parents can complete our simple online admission enquiry form or visit the school administrative office in Samalkha during standard working hours (8:30 AM – 2:00 PM) to register preliminary interest.
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold font-serif font-bold text-xl flex items-center justify-center flex-shrink-0">
                  02
                </div>
                <div>
                  <h4 className="font-serif font-bold text-xl text-school-navy">Step 2: Campus Interaction & Counseling</h4>
                  <p className="text-sm text-school-slate-light mt-1 leading-relaxed">
                    Following enquiry verification, parents and applicants are invited for an informal interactive meeting with our admissions counselors and grade teachers to understand the child's academic profile and learning style.
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold font-serif font-bold text-xl flex items-center justify-center flex-shrink-0">
                  03
                </div>
                <div>
                  <h4 className="font-serif font-bold text-xl text-school-navy">Step 3: Document Verification</h4>
                  <p className="text-sm text-school-slate-light mt-1 leading-relaxed">
                    Submission of the completed admission dossier alongside verified supporting documents (birth certificate, transfer certificate / SLC, academic records, and identification photographs).
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold font-serif font-bold text-xl flex items-center justify-center flex-shrink-0">
                  04
                </div>
                <div>
                  <h4 className="font-serif font-bold text-xl text-school-navy">Step 4: Confirmation & Welcoming</h4>
                  <p className="text-sm text-school-slate-light mt-1 leading-relaxed">
                    Formal seat allocation, student roll number generation, uniform and book guidelines issuance, and orientation briefing ahead of the session commencement.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Mandatory Documents Checklist */}
          <div className="bg-slate-50 rounded-2xl p-8 sm:p-10 border border-slate-200/80">
            <h3 className="font-serif text-2xl font-bold text-school-navy mb-4 flex items-center gap-2">
              <FileText className="w-6 h-6 text-school-blue" />
              <span>Mandatory Documents Checklist</span>
            </h3>
            <p className="text-sm text-school-slate-light mb-6">
              Please prepare clear original and photocopied sets of the following records:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-school-slate">Official Birth Certificate (issued by Municipal authority / Registrar)</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-school-slate">Original School Leaving Certificate (SLC) / Transfer Certificate (TC)</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-school-slate">Previous class marksheet / academic performance report card</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-school-slate">Aadhaar Card copies of student, father, and mother</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-school-slate">Recent colored passport-size photographs of the student (4 copies)</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-school-slate">Recent passport-size photographs of parents / legal guardian</span>
              </div>
            </div>
          </div>

          {/* Age Eligibility Guideline */}
          <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <h5 className="font-bold text-amber-900">Age Eligibility Criteria Note</h5>
              <p className="text-xs sm:text-sm text-amber-800 mt-1 leading-relaxed">
                Age calculations for grade allocations follow governmental education department and regulatory norms as on March 31st of the academic admission year. For precise birth date cut-offs, kindly verify with the administrative desk.
              </p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
