import React, { useState } from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { useSchoolSettings } from '../context/SchoolSettingsContext';
import { Mail, MapPin, Phone, Clock, Send, CheckCircle2, AlertCircle, ExternalLink, MessageCircle } from 'lucide-react';
import { submitContactEnquiry } from '../services/api';

export const ContactPage: React.FC = () => {
  const { settings } = useSchoolSettings();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setRefId(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError('Please fill in all mandatory fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await submitContactEnquiry(formData);
      const generatedRef = res.reference_id || `NJC-${Date.now().toString().slice(-6)}`;
      setRefId(generatedRef);
      setSuccess(`Thank you, ${formData.name}! Your enquiry has been recorded successfully.`);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err: any) {
      setError(err?.message || 'Unable to submit enquiry at this moment. Please email our administrative desk directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner
        title="Contact Us & School Location"
        subtitle="Get in touch with the administrative office of Nav Jyoti Sr. Sec. School, Samalkha."
        breadcrumbs={[{ label: 'Contact Us' }]}
        badge="School Helpdesk"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* 3 Contact Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 hover:shadow-card transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold flex items-center justify-center mb-5">
                  <MapPin className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-xl text-school-navy mb-2">Campus Address</h3>
                <p className="text-sm text-school-slate-light leading-relaxed">
                  {settings.address}
                </p>
              </div>
              <a
                href="https://maps.app.goo.gl/sQjM6oKK8M1iAgr17"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-school-blue hover:text-school-navy uppercase tracking-wider"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 hover:shadow-card transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold flex items-center justify-center mb-5">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-xl text-school-navy mb-2">Official Email</h3>
                <p className="text-sm text-school-slate-light leading-relaxed">
                  For administrative enquiries, admission correspondence, and institutional queries:
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="font-bold text-school-blue text-sm hover:underline block mt-2 break-all"
                >
                  {settings.email}
                </a>
              </div>
              <a
                href={`mailto:${settings.email}`}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-school-blue hover:text-school-navy uppercase tracking-wider"
              >
                <span>Compose Mail</span>
                <Send className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 hover:shadow-card transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-school-navy text-school-gold flex items-center justify-center mb-5">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-xl text-school-navy mb-2">Office Timings</h3>
                <p className="text-sm text-school-slate-light leading-relaxed">
                  {settings.office_hours}
                </p>
                <p className="text-xs text-amber-700 bg-amber-50 px-3 py-1 rounded border border-amber-200 inline-block mt-3">
                  Visitor registration required at reception
                </p>
              </div>
              <div className="mt-6 text-xs text-slate-400 font-medium">
                Karnal District, Haryana
              </div>
            </div>

          </div>

          {/* Form & Map Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-slate-50 rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
                <div className="mb-6">
                  <h3 className="font-serif text-2xl font-bold text-school-navy">Leave an Official Enquiry</h3>
                  <p className="text-sm text-school-slate-light mt-1">
                    Submit your query and our administrative office in Samalkha will reply promptly.
                  </p>
                </div>

                {success && (
                  <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm space-y-1">
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <span>{success}</span>
                    </div>
                    {refId && (
                      <p className="text-xs text-emerald-700 pl-7">
                        Enquiry Reference Number: <strong>{refId}</strong>
                      </p>
                    )}
                  </div>
                )}

                {error && (
                  <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>{error}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                        Your Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Satish Verma"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="10-digit number"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. satish@example.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                        Subject
                      </label>
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                      >
                        <option value="">Select Topic</option>
                        <option value="Admission Query">Admission Query</option>
                        <option value="Fee Structure & Guidelines">Fee Structure & Guidelines</option>
                        <option value="Bus Transport Routes">Bus Transport Routes</option>
                        <option value="Academic Enquiry">Academic Enquiry</option>
                        <option value="Other Query">Other Query</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                      Your Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please describe your enquiry in detail..."
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-70 cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-school-gold" />
                    <span>{loading ? 'Submitting...' : 'Send Message'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Google Map Box */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 shadow-xs h-full flex flex-col">
                <div className="p-3">
                  <h4 className="font-serif font-bold text-lg text-school-navy">Interactive Map</h4>
                  <p className="text-xs text-slate-500">Samalkha, Karnal District, Haryana</p>
                </div>
                <div className="flex-1 rounded-xl overflow-hidden min-h-[350px]">
                  <iframe
                    title="School Interactive Map"
                    src={settings.google_map_embed_url}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>
    </div>
  );
};
