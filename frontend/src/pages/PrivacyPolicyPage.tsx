import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { defaultSettings } from '../data/defaultData';
import { ShieldCheck, Lock, Eye, FileText, CheckCircle2 } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div>
      <PageBanner
        title="Privacy Policy"
        subtitle="Institutional data protection, confidentiality standards, and parental consent principles."
        breadcrumbs={[{ label: 'Privacy Policy' }]}
        badge="Legal & Compliance"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-school-slate text-sm sm:text-base leading-relaxed">
          
          <div className="p-6 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3.5">
            <ShieldCheck className="w-6 h-6 text-school-blue flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif font-bold text-lg text-school-navy">Institutional Commitment to Privacy</h3>
              <p className="text-xs sm:text-sm text-school-slate mt-1">
                Nav Jyoti Sr. Sec. School, Samalkha, values the privacy of its students, parents, staff, and visitors. This policy outlines how information is gathered, safeguarded, and utilized on our official website.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">1. Information We Collect</h3>
            <p>
              When you submit enquiries through our <strong>Contact Form</strong> or <strong>Admission Enquiry Form</strong>, we collect basic details including:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
              <li>Parent or guardian full name, telephone number, and email address.</li>
              <li>Student name, date of birth, and grade/stream applying for.</li>
              <li>Previous educational institute attended (optional).</li>
              <li>Specific messages, notes, or queries submitted by the user.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">2. Purpose of Information Utilization</h3>
            <p>
              Submitted data is used strictly for legitimate institutional purposes:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
              <li>Processing and reviewing admission enquiries.</li>
              <li>Communicating schedule dates, campus tours, or counseling sessions.</li>
              <li>Responding to parent concerns and educational queries.</li>
              <li>Maintaining administrative records for student verification.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">3. Protection of Children’s Information & Photographs</h3>
            <p>
              The safety and dignity of our students are paramount:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
              <li>We never publish sensitive personal contact numbers, private addresses, or identifying documents of students online.</li>
              <li>School event photographs published in our gallery represent sanctioned cultural, sports, and educational functions.</li>
              <li>Parents or guardians wishing to request exclusion of an identifiable student photograph may contact our office at <strong>{defaultSettings.email}</strong>.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">4. Non-Disclosure & Third-Party Protection</h3>
            <p>
              Nav Jyoti Sr. Sec. School does NOT sell, rent, commercialize, or trade personal details with any external marketing agencies. Data is restricted solely to authorized school administrative personnel.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-bold text-xl text-school-navy mb-3">5. Contact Information for Privacy Concerns</h3>
            <p>
              For any clarification regarding our privacy practices or to request modification of your submitted enquiry information:
            </p>
            <div className="mt-3 p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs sm:text-sm">
              <p><strong>Administrative Desk:</strong> Nav Jyoti Sr. Sec. School</p>
              <p><strong>Campus:</strong> Samalkha, Karnal District, Haryana - 132101</p>
              <p><strong>Official Email:</strong> {defaultSettings.email}</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
