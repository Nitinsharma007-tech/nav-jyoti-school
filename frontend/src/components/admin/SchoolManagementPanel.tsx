import React, { useState, useEffect } from 'react';
import {
  Save,
  Upload,
  Building2,
  UserCheck,
  Sparkles,
  CheckCircle2,
  Globe,
  Phone,
  Mail,
  MapPin,
  Clock,
  Image as ImageIcon,
  LocateFixed
} from 'lucide-react';
import { motion } from 'framer-motion';
import { updateAdminSettings, uploadFile } from '../../services/api';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

interface SchoolManagementPanelProps {
  mode: 'profile' | 'leadership';
  settingsData: Record<string, string>;
  onSettingsChange: (updated: Record<string, string>) => void;
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

export const SchoolManagementPanel: React.FC<SchoolManagementPanelProps> = ({
  mode,
  settingsData,
  onSettingsChange,
  onFeedback,
}) => {
  const { settings: liveSettings, refreshSettings } = useSchoolSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    setForm({
      school_name: settingsData.school_name ?? liveSettings.school_name ?? '',
      tagline: settingsData.tagline ?? liveSettings.tagline ?? '',
      location: settingsData.location ?? liveSettings.location ?? '',
      address: settingsData.address ?? liveSettings.address ?? '',
      email: settingsData.email ?? liveSettings.email ?? '',
      phone: settingsData.phone ?? liveSettings.phone ?? '',
      office_hours: settingsData.office_hours ?? liveSettings.office_hours ?? '',
      academic_year: settingsData.academic_year ?? liveSettings.academic_year ?? '2026 - 2027',
      annual_calendar_pdf_url: settingsData.annual_calendar_pdf_url ?? liveSettings.annual_calendar_pdf_url ?? '',
      admission_open: settingsData.admission_open ?? String(liveSettings.admission_open ?? true),
      google_map_embed_url: settingsData.google_map_embed_url ?? liveSettings.google_map_embed_url ?? '',
      hero_headline: settingsData.hero_headline ?? liveSettings.hero_headline ?? '',
      hero_subheading: settingsData.hero_subheading ?? liveSettings.hero_subheading ?? '',
      director_name: settingsData.director_name ?? liveSettings.director_name ?? '',
      director_image: settingsData.director_image ?? liveSettings.director_image ?? '',
      director_quote: settingsData.director_quote ?? liveSettings.director_quote ?? '',
      director_message: settingsData.director_message ?? liveSettings.director_message ?? '',
      principal_name: settingsData.principal_name ?? liveSettings.principal_name ?? '',
      principal_image: settingsData.principal_image ?? liveSettings.principal_image ?? '',
      principal_quote: settingsData.principal_quote ?? liveSettings.principal_quote ?? '',
      principal_message: settingsData.principal_message ?? liveSettings.principal_message ?? '',
    });
  }, [settingsData, liveSettings]);

  const handleField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      onFeedback('error', 'Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
        handleField('google_map_embed_url', embedUrl);
        setLocating(false);
        onFeedback('success', `Location captured (${lat}, ${lng}). Click Save Website Settings to publish!`);
      },
      (err) => {
        setLocating(false);
        onFeedback('error', err.message || 'Unable to access your location. Please allow location permission.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleImageUpload = async (field: 'director_image' | 'principal_image' | 'annual_calendar_pdf_url', file?: File) => {
    if (!file) return;
    setUploadingField(field);
    try {
      const folder =
        field === 'director_image'
          ? 'school_management/director'
          : field === 'principal_image'
          ? 'school_management/principal'
          : 'school_management/academics';
      const res = await uploadFile(file, folder);
      handleField(field, res.url);
      onFeedback('success', 'File uploaded! Click Save Website Settings to publish it to the website.');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to upload file.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSettings(form);
      onSettingsChange(form);
      await refreshSettings();
      onFeedback('success', 'Website content updated and published live!');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to save website settings.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'leadership') {
    return (
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        onSubmit={handleSave}
        className="space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-card">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
              <UserCheck className="w-4 h-4 text-school-gold-dark" />
              <span>School Management • Leadership</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Director & Principal Profiles
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update photos, names, quotes, and full messages displayed on the homepage and leadership pages.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-school-navy to-school-blue hover:from-school-blue hover:to-school-navy text-white font-semibold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-school-gold" />
            <span>{saving ? 'Saving...' : 'Save Leadership Changes'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Director Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-school-gold shadow-md bg-slate-100 flex-shrink-0">
                {form.director_image ? (
                  <img src={form.director_image} alt="Director" className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-school-gold-dark">Director Profile</span>
                <h3 className="font-serif text-xl font-bold text-school-navy truncate">
                  {form.director_name || 'Director Name'}
                </h3>
                <label className="mt-2 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-school-gold/20 text-school-navy text-xs font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingField === 'director_image' ? 'Uploading...' : 'Upload Director Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('director_image', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Director Name</label>
              <input
                type="text"
                value={form.director_name || ''}
                onChange={(e) => handleField('director_name', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Photo URL</label>
              <input
                type="text"
                value={form.director_image || ''}
                onChange={(e) => handleField('director_image', e.target.value)}
                placeholder="/uploads/..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Featured Quote</label>
              <textarea
                rows={2}
                value={form.director_quote || ''}
                onChange={(e) => handleField('director_quote', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Director's Message</label>
              <textarea
                rows={4}
                value={form.director_message || ''}
                onChange={(e) => handleField('director_message', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>
          </div>

          {/* Principal Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-school-gold shadow-md bg-slate-100 flex-shrink-0">
                {form.principal_image ? (
                  <img src={form.principal_image} alt="Principal" className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-school-blue">Principal Profile</span>
                <h3 className="font-serif text-xl font-bold text-school-navy truncate">
                  {form.principal_name || 'Principal Name'}
                </h3>
                <label className="mt-2 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-school-gold/20 text-school-navy text-xs font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingField === 'principal_image' ? 'Uploading...' : 'Upload Principal Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('principal_image', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Principal Name</label>
              <input
                type="text"
                value={form.principal_name || ''}
                onChange={(e) => handleField('principal_name', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Photo URL</label>
              <input
                type="text"
                value={form.principal_image || ''}
                onChange={(e) => handleField('principal_image', e.target.value)}
                placeholder="/uploads/..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Featured Quote</label>
              <textarea
                rows={2}
                value={form.principal_quote || ''}
                onChange={(e) => handleField('principal_quote', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Principal's Message</label>
              <textarea
                rows={4}
                value={form.principal_message || ''}
                onChange={(e) => handleField('principal_message', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-school-blue text-sm"
              />
            </div>
          </div>
        </div>
      </motion.form>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSave}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-card">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
            <Building2 className="w-4 h-4 text-school-gold-dark" />
            <span>School Management • Website Profile</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-school-navy">
            General School & Website Settings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit institutional details, academic session, contact info, and hero copy across the entire website.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-school-navy to-school-blue hover:from-school-blue hover:to-school-navy text-white font-semibold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4 text-school-gold" />
          <span>{saving ? 'Saving...' : 'Save Website Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
          <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2 pb-3 border-b border-slate-100">
            <Globe className="w-4 h-4 text-school-blue" />
            <span>Institutional Identity</span>
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">School Name</label>
            <input
              type="text"
              value={form.school_name || ''}
              onChange={(e) => handleField('school_name', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">School Motto / Tagline</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => handleField('tagline', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Academic Year</label>
              <input
                type="text"
                value={form.academic_year || ''}
                onChange={(e) => handleField('academic_year', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Admissions Status</label>
              <select
                value={form.admission_open || 'true'}
                onChange={(e) => handleField('admission_open', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="true">Open (Accepting Enquiries)</option>
                <option value="false">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Hero Headline</label>
            <input
              type="text"
              value={form.hero_headline || ''}
              onChange={(e) => handleField('hero_headline', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Hero Subheading</label>
            <textarea
              rows={2}
              value={form.hero_subheading || ''}
              onChange={(e) => handleField('hero_subheading', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold text-school-navy uppercase tracking-wider">
                Annual Calendar PDF (Academics → Annual Calendar)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-school-navy hover:bg-school-blue text-white text-[11px] font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-school-gold" />
                <span>{uploadingField === 'annual_calendar_pdf_url' ? 'Uploading PDF...' : 'Upload Calendar PDF'}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => handleImageUpload('annual_calendar_pdf_url', e.target.files?.[0])}
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.annual_calendar_pdf_url || ''}
                onChange={(e) => handleField('annual_calendar_pdf_url', e.target.value)}
                placeholder="Upload a PDF above or paste PDF link..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              {form.annual_calendar_pdf_url && (
                <button
                  type="button"
                  onClick={() => handleField('annual_calendar_pdf_url', '')}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
          <h3 className="font-serif text-lg font-bold text-school-navy flex items-center gap-2 pb-3 border-b border-slate-100">
            <Sparkles className="w-4 h-4 text-school-gold-dark" />
            <span>Contact & Campus Coordinates</span>
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Official Email</span>
            </label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => handleField('email', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Contact Phone</span>
            </label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={(e) => handleField('phone', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Office Hours</span>
            </label>
            <input
              type="text"
              value={form.office_hours || ''}
              onChange={(e) => handleField('office_hours', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Short Location</span>
            </label>
            <input
              type="text"
              value={form.location || ''}
              onChange={(e) => handleField('location', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Full Campus Address</label>
            <textarea
              rows={2}
              value={form.address || ''}
              onChange={(e) => handleField('address', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Google Map Location</label>
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold cursor-pointer disabled:opacity-60"
              >
                <LocateFixed className="w-3.5 h-3.5 text-emerald-600" />
                <span>{locating ? 'Detecting GPS...' : 'Use My Current Location'}</span>
              </button>
            </div>
            <input
              type="text"
              value={form.google_map_embed_url || ''}
              onChange={(e) => handleField('google_map_embed_url', e.target.value)}
              placeholder="https://maps.google.com/maps?q=lat,lng&z=16&output=embed"
              className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs"
            />
            {form.google_map_embed_url && (
              <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-100">
                <iframe
                  title="Campus Map Preview"
                  src={form.google_map_embed_url}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Changes saved here are stored in the database and reflected on the live website.</span>
          </div>
        </div>
      </div>
    </motion.form>
  );
};
