import React, { useState } from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { useSchoolSettings } from '../context/SchoolSettingsContext';
import { GraduationCap, Send, CheckCircle2, AlertCircle, FileCheck, Phone, Mail, Clock } from 'lucide-react';
import { submitAdmissionEnquiry } from '../services/api';

export const AdmissionEnquiryPage: React.FC = () => {
  const { settings } = useSchoolSettings();
  const [formData, setFormData] = useState({
    parent_name: '',
    student_name: '',
    dob: '',
    class_applying_for: '',
    phone: '',
    email: '',
    previous_school: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const classes = [
    'Nursery / Kindergarten',
    'Grade I',
    'Grade II',
    'Grade III',
    'Grade IV',
    'Grade V',
    'Grade VI',
    'Grade VII',
    'Grade VIII',
    'Grade IX',
    'Grade X',
    'Grade XI (Science Stream)',
    'Grade XI (Commerce Stream)',
    'Grade XI (Humanities / Arts Stream)',
    'Grade XII (Science Stream)',
    'Grade XII (Commerce Stream)',
    'Grade XII (Humanities / Arts Stream)'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setRefId(null);

    // Validation
    if (!formData.parent_name.trim() || !formData.student_name.trim() || !formData.dob || !formData.class_applying_for || !formData.phone.trim() || !formData.email.trim()) {
      setError('Please complete all mandatory fields marked with an asterisk (*).');
      setLoading(false);
      return;
    }

    // Phone number format validation (10 digits)
    const phoneClean = formData.phone.replace(/[^0-9]/g, '');
    if (phoneClean.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      setLoading(false);
      return;
    }

    try {
      const res = await submitAdmissionEnquiry(formData);
      const generatedRef = res.reference_id || `NJA-${Date.now().toString().slice(-6)}`;
      setRefId(generatedRef);
      setSuccess(`Your admission enquiry for ${formData.student_name} (Class: ${formData.class_applying_for}) has been successfully submitted!`);
      setFormData({
        parent_name: '',
        student_name: '',
        dob: '',
        class_applying_for: '',
        phone: '',
        email: '',
        previous_school: '',
        message: ''
      });
    } catch (err: any) {
      setError(err?.message || 'Unable to submit enquiry at this moment. Please call or email the school office directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner
        title="Online Admission Enquiry"
        subtitle={`Session ${settings.academic_year} Enrolment Applications for Nav Jyoti Sr. Sec. School, Samalkha.`}
        breadcrumbs={[
          { label: 'Admissions', path: '/admissions/procedure' },
          { label: 'Online Enquiry' }
        ]}
        badge="Official Admission Portal"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Form Column */}
            <div className="lg:col-span-8">
              <div className="bg-slate-50 rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
                
                <div className="mb-8 pb-4 border-b border-slate-200">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-blue-50 text-school-blue text-xs font-bold uppercase tracking-wider mb-2">
                    <GraduationCap className="w-4 h-4" />
                    <span>Application Form</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">
                    Student & Guardian Details
                  </h2>
                  <p className="text-xs sm:text-sm text-school-slate-light mt-1">
                    Fill in the form below. Our admissions committee will examine details and contact you for campus interaction.
                  </p>
                </div>

                {success && (
                  <div className="mb-8 p-6 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                      <h4 className="font-serif font-bold text-lg text-emerald-900">Application Submitted Successfully</h4>
                    </div>
                    <p className="text-sm leading-relaxed">{success}</p>
                    {refId && (
                      <div className="inline-block px-4 py-2 bg-white rounded-lg border border-emerald-200 text-xs font-mono font-bold text-emerald-800">
                        Application Tracking Reference: <span className="text-base text-school-navy">{refId}</span>
                      </div>
                    )}
                    <p className="text-xs text-emerald-700">
                      Kindly note this reference number for all future communications with our admissions office.
                    </p>
                  </div>
                )}

                {error && (
                  <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>{error}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* Parent Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                        Parent / Guardian Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.parent_name}
                        onChange={(e) => setFormData({ ...formData, parent_name: e.target.value })}
                        placeholder="e.g. Surender Sharma"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                        Student Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.student_name}
                        onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>
                  </div>

                  {/* DOB & Grade Applying For */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                        Student Date of Birth <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                        Class Applying For <span className="text-rose-500">*</span>
                      </label>
                      <select
                        required
                        value={formData.class_applying_for}
                        onChange={(e) => setFormData({ ...formData, class_applying_for: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      >
                        <option value="">Select Grade / Stream</option>
                        {classes.map((cls, i) => (
                          <option key={i} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Phone & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                        Parent Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="10-digit phone number"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. parent@example.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>
                  </div>

                  {/* Previous School */}
                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                      Previous School Attended (If Applicable)
                    </label>
                    <input
                      type="text"
                      value={formData.previous_school}
                      onChange={(e) => setFormData({ ...formData, previous_school: e.target.value })}
                      placeholder="School name and location"
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                    />
                  </div>

                  {/* Additional Remarks */}
                  <div>
                    <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                      Additional Message / Specific Requirements (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Any specific interests, transport inquiry, or questions..."
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white resize-y"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-school-navy hover:bg-school-blue text-white font-bold text-sm uppercase tracking-wider transition-all shadow-md hover:shadow-lg disabled:opacity-70 cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-school-gold" />
                      <span>{loading ? 'Submitting Application...' : 'Submit Admission Enquiry'}</span>
                    </button>
                  </div>

                </form>

              </div>
            </div>

            {/* Sidebar Information Column */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-school-navy text-white rounded-2xl p-6 sm:p-8 border-t-4 border-school-gold shadow-md space-y-4">
                <h3 className="font-serif font-bold text-xl text-white">Admissions Helpdesk</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Have questions about age cut-offs, documentation, or transport options? Contact our school admissions desk directly.
                </p>

                <div className="pt-2 space-y-3 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-school-gold mt-1 flex-shrink-0" />
                    <div>
                      <span className="text-slate-400 text-xs block">Official Email</span>
                      <a href={`mailto:${settings.email}`} className="font-medium hover:text-school-gold break-all">
                        {settings.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-school-gold mt-1 flex-shrink-0" />
                    <div>
                      <span className="text-slate-400 text-xs block">Office Hours</span>
                      <span className="text-slate-200">{settings.office_hours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 text-xs text-school-slate space-y-2">
                <div className="flex items-center gap-2 font-bold text-school-navy text-sm">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>Important Privacy Notice</span>
                </div>
                <p className="leading-relaxed text-slate-600">
                  Information submitted via this admission enquiry form is treated with strict confidentiality and used exclusively for admissions communication by Nav Jyoti Sr. Sec. School. We never share student information with third parties.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>
    </div>
  );
};
