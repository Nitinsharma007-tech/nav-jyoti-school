import React, { useState } from 'react';
import { Mail, MapPin, Phone, Clock, Send, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';
import { submitContactEnquiry } from '../../services/api';

export const QuickContactSection: React.FC = () => {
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
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await submitContactEnquiry(formData);
      setSuccess(`Thank you, ${formData.name}! Your enquiry has been received (Ref: ${res.reference_id || 'NJ-ENQ'}). Our administrative office will contact you soon.`);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err: any) {
      setError(err?.message || 'Unable to submit enquiry at this moment. Please email us directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-white" id="quick-contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider mb-3">
            <Mail className="w-3.5 h-3.5 text-school-blue" />
            <span>Connect With Us</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
            Contact & School Location
          </h2>
          <p className="mt-4 text-school-slate text-base sm:text-lg">
            We are here to answer your queries regarding admissions, school visits, and academic programs.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Address, Map, Timings */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-6">
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-school-navy text-school-gold flex items-center justify-center flex-shrink-0 mt-1">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-school-navy uppercase tracking-wider">Campus Address</h4>
                  <p className="text-sm text-school-slate mt-1 leading-relaxed">{settings.address}</p>
                  <a
                    href="https://maps.app.goo.gl/sQjM6oKK8M1iAgr17"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-school-blue font-semibold mt-2 hover:underline"
                  >
                    <span>Get Directions on Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-school-navy text-school-gold flex items-center justify-center flex-shrink-0 mt-1">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-school-navy uppercase tracking-wider">Official Email</h4>
                  <a 
                    href={`mailto:${settings.email}`}
                    className="text-sm text-school-slate hover:text-school-blue mt-1 block font-medium break-all"
                  >
                    {settings.email}
                  </a>
                  <p className="text-xs text-slate-500 mt-0.5">Replies typically within 24 business hours</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-school-navy text-school-gold flex items-center justify-center flex-shrink-0 mt-1">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-school-navy uppercase tracking-wider">Office Hours</h4>
                  <p className="text-sm text-school-slate mt-1">{settings.office_hours}</p>
                </div>
              </div>

            </div>

            {/* Google Maps Embed */}
            <div className="rounded-2xl overflow-hidden shadow-xs border border-slate-200 h-64 sm:h-72 bg-slate-100">
              <iframe
                title="School Location Map"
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

          {/* Right Column: Working Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-slate-50 rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
              <div className="mb-6">
                <h3 className="font-serif text-2xl font-bold text-school-navy">Send an Official Message</h3>
                <p className="text-sm text-school-slate-light mt-1">
                  Leave your enquiry and contact details; our administrative office will get back to you promptly.
                </p>
              </div>

              {success && (
                <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>{success}</div>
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
                      Your Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="10-digit mobile number"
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
                      placeholder="e.g. parent@example.com"
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                      Subject / Query Category
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white"
                    >
                      <option value="">Select Topic</option>
                      <option value="Admission Query">Admission Query</option>
                      <option value="Fee Structure & Guidelines">Fee Structure & Guidelines</option>
                      <option value="Transport & Bus Route">Transport & Bus Route</option>
                      <option value="Academic Enquiry">Academic Enquiry</option>
                      <option value="General Information">General Information</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-school-navy uppercase tracking-wider mb-1.5">
                    Your Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Please mention your question, student's grade if applicable, or specific request..."
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm bg-white resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-70 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Submitting Message...' : 'Submit Enquiry'}</span>
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
