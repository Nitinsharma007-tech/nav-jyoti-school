import React, { useState, useEffect } from 'react';
import { Trophy, Plus, Trash2, Upload, User, Award, Sparkles, Edit } from 'lucide-react';
import { motion } from 'framer-motion';
import { updateAdminSettings, uploadFile } from '../../services/api';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';
import { AchieverItem, parseAchievers } from '../../pages/MeritoriousStudentsPage';

interface AchieversManagementPanelProps {
  settingsData: Record<string, string>;
  onSettingsChange: (updated: Record<string, string>) => void;
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

const LEVELS = [
  'State Level',
  'District Level',
  'Board Topper',
  'Cash Prize Winner',
  'Sports / Co-Curricular',
];

export const AchieversManagementPanel: React.FC<AchieversManagementPanelProps> = ({
  settingsData,
  onSettingsChange,
  onFeedback,
}) => {
  const { settings: liveSettings, refreshSettings } = useSchoolSettings();
  const [list, setList] = useState<AchieverItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<Omit<AchieverItem, 'id'>>({
    name: '',
    class_name: '',
    level: 'District Level',
    achievement: '',
    cash_prize: '',
    year: liveSettings.academic_year || '2026 - 2027',
    photo_url: '',
    note: '',
  });

  useEffect(() => {
    const raw = settingsData.achievers_json ?? liveSettings.achievers_json ?? '[]';
    setList(parseAchievers(raw));
  }, [settingsData.achievers_json, liveSettings.achievers_json]);

  const persistList = async (nextList: AchieverItem[], successMsg: string) => {
    setSaving(true);
    try {
      const jsonStr = JSON.stringify(nextList);
      await updateAdminSettings({ achievers_json: jsonStr });
      setList(nextList);
      onSettingsChange({ ...settingsData, achievers_json: jsonStr });
      await refreshSettings();
      onFeedback('success', successMsg);
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to save meritorious students.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const res = await uploadFile(file, 'school_management/achievers');
      setForm((prev) => ({ ...prev, photo_url: res.url }));
      onFeedback('success', 'Student photo uploaded to Google Drive!');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to upload photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      class_name: '',
      level: 'District Level',
      achievement: '',
      cash_prize: '',
      year: liveSettings.academic_year || '2026 - 2027',
      photo_url: '',
      note: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.achievement.trim()) {
      onFeedback('error', 'Please enter Student Name and Achievement / Rank.');
      return;
    }

    if (editingId) {
      const next = list.map((item) =>
        item.id === editingId ? { ...form, id: editingId } : item
      );
      await persistList(next, 'Meritorious student updated!');
    } else {
      const next: AchieverItem[] = [
        { ...form, id: `ach-${Date.now()}` },
        ...list,
      ];
      await persistList(next, 'Meritorious student added to website!');
    }
    resetForm();
  };

  const handleEdit = (item: AchieverItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      class_name: item.class_name,
      level: item.level || 'District Level',
      achievement: item.achievement,
      cash_prize: item.cash_prize || '',
      year: item.year || '',
      photo_url: item.photo_url || '',
      note: item.note || '',
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this student from Meritorious Students?')) return;
    const next = list.filter((item) => item.id !== id);
    await persistList(next, 'Entry removed from Meritorious Students.');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-gold-dark mb-1">
              <Trophy className="w-4 h-4" />
              <span>School Management • Hall of Excellence</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              {editingId ? 'Edit Meritorious Student' : 'Add Meritorious Student / Achiever'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showcases 1st/2nd State &amp; District rank holders and cash prize winners under Academics → Meritorious Students.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Photo Box */}
          <div className="md:col-span-3 flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border-2 border-school-gold flex items-center justify-center shadow-sm">
              {form.photo_url ? (
                <img src={form.photo_url} alt="Student" className="w-full h-full object-cover object-top" />
              ) : (
                <User className="w-10 h-10 text-slate-300" />
              )}
            </div>
            <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-school-navy hover:bg-school-blue text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-school-gold" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          {/* Fields */}
          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Student Name *</label>
              <input
                required
                type="text"
                placeholder="e.g. Aarav Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Class / Batch</label>
              <input
                type="text"
                placeholder="e.g. Class XII (Science) / 10th"
                value={form.class_name}
                onChange={(e) => setForm({ ...form, class_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Level / Category</label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Year / Session</label>
              <input
                type="text"
                placeholder="e.g. 2026 - 2027"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Achievement / Rank *</label>
              <input
                required
                type="text"
                placeholder="e.g. 1st in District / 2nd in State (98.4%)"
                value={form.achievement}
                onChange={(e) => setForm({ ...form, achievement: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-emerald-700 uppercase mb-1">Cash Prize / Award (Optional)</label>
              <input
                type="text"
                placeholder="e.g. ₹21,000 Cash Prize & Gold Medal"
                value={form.cash_prize}
                onChange={(e) => setForm({ ...form, cash_prize: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/30 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Details / Note (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Awarded by Hon'ble Education Minister at State Felicitation Ceremony"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingPhoto}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-bold text-xs uppercase tracking-wider shadow cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Achiever' : 'Add to Meritorious List'}</span>
          </button>
        </div>
      </form>

      {/* Existing List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-school-navy">
          Published Meritorious Students ({list.length})
        </h3>
        {list.length === 0 ? (
          <p className="text-xs text-slate-500">No meritorious students added yet. Use the form above to add achievers.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {list.map((item) => (
              <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-4 bg-white hover:bg-slate-50">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-school-gold/70 flex-shrink-0 flex items-center justify-center">
                    {item.photo_url ? (
                      <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover object-top" />
                    ) : (
                      <User className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif font-bold text-school-navy text-sm sm:text-base">{item.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-school-blue text-[10px] font-bold uppercase">
                        {item.level}
                      </span>
                      {item.class_name && <span className="text-xs text-slate-500">{item.class_name}</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs mt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <Award className="w-3.5 h-3.5" /> {item.achievement}
                      </span>
                      {item.cash_prize && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <Sparkles className="w-3.5 h-3.5" /> {item.cash_prize}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-school-navy cursor-pointer"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
