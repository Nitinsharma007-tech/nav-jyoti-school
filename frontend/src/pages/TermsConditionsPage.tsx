import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { defaultSettings } from '../data/defaultData';
import { FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export const TermsConditionsPage: React.FC = () => {
  return (
    <div>
      <PageBanner
        title="Terms & Conditions"
        subtitle="General guidelines, website terms of use, and admission enquiry stipulations."
        breadcrumbs={[{ label: 'Terms & Conditions' }]}
        badge="Legal & Compliance"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-school-slate text-sm sm:text-base leading-relaxed">
          
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3.5">
            <FileText className="w-6 h-6 text-school-navy flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif font-bold text-lg text-school-navy">Website Usage Agreement</h3>
              <p className="text-xs sm:text-sm text-school-slate mt-1">
                By accessing and using this official website of <strong>Nav Jyoti Sr. Sec. School, Samalkha</strong>, you agree to comply with and be bound by the following institutional terms and conditions.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">1. Nature of the Website</h3>
            <p>
              This website is an informational, educational, and communications portal provided by Nav Jyoti Sr. Sec. School for parents, current students, faculty, and prospective admissions. It serves to convey official notices, educational curricula, institutional milestones, and school guidelines.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">2. Admission Enquiry Policy</h3>
            <p>
              Submission of an online admission enquiry form does not guarantee automatic admission or seat allocation. Final admission is granted solely following document verification, meeting prescribed age criteria, availability of seats, and formal administrative authorization by the Principal / Director.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">3. Intellectual Property Rights</h3>
            <p>
              The school crest, logo, written descriptions, syllabus overviews, photographs, circulars, and designs displayed on this website are the intellectual property of Nav Jyoti Sr. Sec. School. Unauthorized reproduction, modification, or commercial exploitation is strictly prohibited.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">4. Accuracy of Information & Updates</h3>
            <p>
              While school administration undertakes diligent efforts to ensure timeliness and accuracy of notices, syllabus outlines, and examination dates, schedules are subject to official revision. Parents are advised to cross-check critical notices with the administrative desk.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">5. Jurisdiction</h3>
            <p>
              Any disputes or legal matters relating to school admissions, services, or web portal usage shall be subject to the exclusive jurisdiction of the competent courts in Karnal district, Haryana, India.
            </p>
          </div>

        </div>
      </section>
    </div>
  );
};
