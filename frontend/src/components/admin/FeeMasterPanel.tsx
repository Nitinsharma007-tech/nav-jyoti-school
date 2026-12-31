import React, { useState, useEffect, useCallback } from 'react';
import {
  IndianRupee,
  Save,
  Bus,
  Plus,
  Trash2,
  GraduationCap,
  RefreshCw,
  MapPin
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  ClassFeeMasterItem,
  TransportVillageItem,
  fetchFeeMaster,
  saveClassFeeMaster,
  addTransportVillage,
  deleteTransportVillage,
} from '../../services/api';

interface FeeMasterPanelProps {
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

const ADMISSION_ELIGIBLE_CLASSES = new Set(['Nursery', 'Class I', 'Class VI', 'Class IX', 'Class XI']);

export const FeeMasterPanel: React.FC<FeeMasterPanelProps> = ({ onFeedback }) => {
  const [classes, setClasses] = useState<ClassFeeMasterItem[]>([]);
  const [villages, setVillages] = useState<TransportVillageItem[]>([]);
  const [recalculate, setRecalculate] = useState(true);
  const [savingClasses, setSavingClasses] = useState(false);

  const [newVillageName, setNewVillageName] = useState('');
  const [newVillageFee, setNewVillageFee] = useState('');
  const [addingVillage, setAddingVillage] = useState(false);

  const loadMaster = useCallback(async () => {
    try {
      const data = await fetchFeeMaster();
      setClasses(data.classes);
      setVillages(data.villages);
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to load fee master.');
    }
  }, [onFeedback]);

  useEffect(() => {
    loadMaster();
  }, [loadMaster]);

  const handleClassChange = (index: number, field: keyof ClassFeeMasterItem, value: string) => {
    const num = parseFloat(value) || 0;
    setClasses((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: num } : item))
    );
  };

  const handleSaveClasses = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingClasses(true);
    try {
      await saveClassFeeMaster(classes, recalculate);
      onFeedback('success', 'Class fee structure & admission charges saved!');
      loadMaster();
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to save class fees.');
    } finally {
      setSavingClasses(false);
    }
  };

  const handleAddVillage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVillageName.trim()) {
      onFeedback('error', 'Enter a village / route name.');
      return;
    }
    setAddingVillage(true);
    try {
      await addTransportVillage(newVillageName.trim(), parseFloat(newVillageFee) || 0);
      setNewVillageName('');
      setNewVillageFee('');
      onFeedback('success', 'Village transport fee added!');
      loadMaster();
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to add village.');
    } finally {
      setAddingVillage(false);
    }
  };

  const handleDeleteVillage = async (v: TransportVillageItem) => {
    if (!window.confirm(`Delete transport village "${v.village_name}"?`)) return;
    try {
      await deleteTransportVillage(v.id);
      onFeedback('success', `Removed ${v.village_name}.`);
      loadMaster();
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to delete village.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Class-Wise Monthly & Admission Fee Structure */}
      <form onSubmit={handleSaveClasses} className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
              <GraduationCap className="w-4 h-4 text-school-gold-dark" />
              <span>Fees Management • Master Structure</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Class-Wise Monthly Fee & Admission Charges
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Set monthly tuition fees and new-admission charges per class. New or imported students automatically calculate from this table.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={recalculate}
                onChange={(e) => setRecalculate(e.target.checked)}
                className="rounded border-slate-300 text-school-navy"
              />
              <RefreshCw className="w-3.5 h-3.5 text-school-blue" />
              <span>Update existing students</span>
            </label>

            <button
              type="submit"
              disabled={savingClasses}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-school-navy to-school-blue text-white font-bold text-xs uppercase tracking-wider shadow cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-school-gold" />
              <span>{savingClasses ? 'Saving...' : 'Save Class Fees'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3">Class</th>
                <th className="py-3 px-3">Monthly Fee (₹)</th>
                <th className="py-3 px-3">Months / Year</th>
                <th className="py-3 px-3">Annual Tuition (₹)</th>
                <th className="py-3 px-3">Admission Charge (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classes.map((cls, idx) => (
                <tr key={cls.class_name} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3 font-bold text-school-navy">{cls.class_name}</td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0"
                      value={cls.monthly_fee}
                      onChange={(e) => handleClassChange(idx, 'monthly_fee', e.target.value)}
                      className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={cls.annual_months}
                      onChange={(e) => handleClassChange(idx, 'annual_months', e.target.value)}
                      className="w-20 px-3 py-1.5 rounded-lg border border-slate-200 text-sm"
                    />
                  </td>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">
                    ₹{(cls.monthly_fee * cls.annual_months).toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3">
                    {ADMISSION_ELIGIBLE_CLASSES.has(cls.class_name) ? (
                      <input
                        type="number"
                        min="0"
                        value={cls.admission_charge}
                        onChange={(e) => handleClassChange(idx, 'admission_charge', e.target.value)}
                        className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold"
                      />
                    ) : (
                      <span className="text-xs text-slate-400 italic">Not Applicable</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>

      {/* Village-Wise Transport Fee Structure */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-emerald mb-1">
            <Bus className="w-4 h-4" />
            <span>Transport Routes • Village-Wise Fees</span>
          </div>
          <h3 className="font-serif text-xl font-bold text-school-navy">
            Village Transport Fee Structure ({villages.length} Villages)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Add villages and their monthly bus fee. When a student selects a village, transport fee is added automatically.
          </p>
        </div>

        {/* Add Village Form */}
        <form onSubmit={handleAddVillage} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-200/80">
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> Village / Stop Name</span>
            </label>
            <input
              type="text"
              required
              value={newVillageName}
              onChange={(e) => setNewVillageName(e.target.value)}
              placeholder="e.g. Birachpur, Staundi, Gharaunda"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              <span className="inline-flex items-center gap-1"><IndianRupee className="w-3 h-3" /> Monthly Transport Fee (₹)</span>
            </label>
            <input
              type="number"
              required
              min="0"
              value={newVillageFee}
              onChange={(e) => setNewVillageFee(e.target.value)}
              placeholder="e.g. 600"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={addingVillage}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4 text-school-gold" />
              <span>Add</span>
            </button>
          </div>
        </form>

        {/* Villages Grid */}
        {villages.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-4">
            No villages added yet. Add your first village above.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {villages.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <div>
                  <div className="font-bold text-sm text-school-navy">{v.village_name}</div>
                  <div className="text-xs text-emerald-700 font-semibold">
                    ₹{v.monthly_fee.toLocaleString('en-IN')}/month (₹{(v.monthly_fee * 12).toLocaleString('en-IN')}/yr)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteVillage(v)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete Village"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
