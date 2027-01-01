import React, { useState, useEffect, useCallback } from 'react';
import {
  FileBarChart2,
  Download,
  Printer,
  Calendar,
  IndianRupee,
  Receipt,
  Banknote,
  Smartphone,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  API_BASE,
  fetchFeeLedger,
  fetchStudentClasses,
  FeeLedgerEntry,
  FeeLedgerResponse,
} from '../../services/api';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';
import { FeeReceiptTemplate } from './FeeReceiptTemplate';

interface ReportManagementPanelProps {
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

export const ReportManagementPanel: React.FC<ReportManagementPanelProps> = ({ onFeedback }) => {
  const { settings } = useSchoolSettings();

  const currentMonth = new Date().toISOString().slice(0, 7);
  const [filterMode, setFilterMode] = useState<'month' | 'range' | 'all'>('month');
  const [month, setMonth] = useState<string>(currentMonth);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [className, setClassName] = useState<string>('All');
  const [paymentMode, setPaymentMode] = useState<string>('All');

  const [classes, setClasses] = useState<string[]>([]);
  const [ledger, setLedger] = useState<FeeLedgerResponse>({
    summary: { total_collected: 0, total_receipts: 0, cash_total: 0, upi_total: 0, bank_total: 0 },
    entries: [],
  });
  const [loading, setLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<FeeLedgerEntry | null>(null);

  const loadLedger = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        class_name: className,
        payment_mode: paymentMode,
      };
      if (filterMode === 'month' && month) params.month = month;
      if (filterMode === 'range') {
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;
      }
      const data = await fetchFeeLedger(params);
      setLedger(data);
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to load fee ledger.');
    } finally {
      setLoading(false);
    }
  }, [filterMode, month, startDate, endDate, className, paymentMode, onFeedback]);

  useEffect(() => {
    fetchStudentClasses()
      .then((res) => setClasses(res.classes.map((c) => c.class_name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const handleDownloadCsv = async () => {
    try {
      const sp = new URLSearchParams();
      if (filterMode === 'month' && month) sp.append('month', month);
      if (filterMode === 'range') {
        if (startDate) sp.append('start_date', startDate);
        if (endDate) sp.append('end_date', endDate);
      }
      if (className !== 'All') sp.append('class_name', className);
      if (paymentMode !== 'All') sp.append('payment_mode', paymentMode);

      const res = await fetch(`${API_BASE}/students/fees/ledger/csv?${sp.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const tag = filterMode === 'month' ? month : filterMode === 'range' ? `${startDate || 'start'}_to_${endDate || 'end'}` : 'all';
      a.download = `navjyoti_fee_ledger_${tag}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      onFeedback('success', 'Fee ledger CSV downloaded!');
    } catch (err: any) {
      onFeedback('error', err.message || 'Failed to export CSV ledger.');
    }
  };

  const esc = (v: unknown) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const handlePrintLedgerReport = () => {
    const periodLabel =
      filterMode === 'month'
        ? `Month: ${month}`
        : filterMode === 'range'
        ? `Period: ${startDate || 'Start'} to ${endDate || 'Today'}`
        : 'All Time';

    const rowsHtml = ledger.entries
      .map(
        (e, i) => `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${esc(e.receipt_no)}</strong></td>
          <td>${esc(e.payment_date)}</td>
          <td>${esc(e.student_name)}</td>
          <td>${esc(e.class_name)} (${esc(e.section)}) - ${esc(e.roll_no)}</td>
          <td>${esc(e.fee_period)}</td>
          <td>${esc(e.payment_mode)}</td>
          <td style="text-align:right;font-weight:700;">&#8377;${e.amount_paid.toLocaleString('en-IN')}</td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Fee Ledger Report - ${periodLabel}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f2537; margin: 0; padding: 16px; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f2537; padding-bottom: 12px; margin-bottom: 14px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { width: 52px; height: 52px; border-radius: 50%; border: 2px solid #d6ad60; object-fit: contain; }
    h1 { margin: 0; font-size: 20px; font-family: Georgia, serif; }
    .sub { font-size: 11px; color: #475569; margin-top: 2px; }
    .summary { display: flex; gap: 16px; margin-bottom: 14px; font-size: 12px; }
    .sum-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    th { background: #0f2537; color: #fff; padding: 8px 10px; text-align: left; text-transform: uppercase; font-size: 10px; }
    td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; }
    .total-row td { background: #ecfdf5; font-weight: 800; font-size: 12.5px; border-top: 2px solid #0f2537; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <img src="${window.location.origin}/logo.png" alt="Logo" />
      <div>
        <h1>${esc(settings.school_name)} — Official Fee Collection Ledger</h1>
        <div class="sub">${esc(settings.address)} &bull; ${esc(periodLabel)} &bull; Class: ${esc(className)} &bull; Mode: ${esc(paymentMode)}</div>
      </div>
    </div>
    <div style="text-align:right;font-size:11px;color:#475569;">
      <div>Generated: ${esc(new Date().toLocaleDateString('en-IN'))}</div>
      <div>Session: ${esc(settings.academic_year)}</div>
    </div>
  </div>
  <div class="summary">
    <div class="sum-box">Total Receipts: <strong>${ledger.summary.total_receipts}</strong></div>
    <div class="sum-box">Cash: <strong>&#8377;${ledger.summary.cash_total.toLocaleString('en-IN')}</strong></div>
    <div class="sum-box">UPI: <strong>&#8377;${ledger.summary.upi_total.toLocaleString('en-IN')}</strong></div>
    <div class="sum-box">Bank/Other: <strong>&#8377;${ledger.summary.bank_total.toLocaleString('en-IN')}</strong></div>
    <div class="sum-box" style="background:#ecfdf5;border-color:#10b981;">Grand Total: <strong>&#8377;${ledger.summary.total_collected.toLocaleString('en-IN')}</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Receipt No</th><th>Date</th><th>Student Name</th><th>Class / Roll</th><th>Fee Head</th><th>Mode</th><th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || '<tr><td colspan="8" style="text-align:center;padding:20px;">No fee records found for this period.</td></tr>'}
      <tr class="total-row">
        <td colspan="7" style="text-align:right;">TOTAL COLLECTED</td>
        <td style="text-align:right;">&#8377;${ledger.summary.total_collected.toLocaleString('en-IN')}</td>
      </tr>
    </tbody>
  </table>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=1024,height=740');
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 350);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-school-blue mb-1">
              <FileBarChart2 className="w-4 h-4 text-school-gold-dark" />
              <span>Report Management • Accounts Ledger</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-school-navy">
              Monthly & Period Fee Ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter fee collections by month or custom date range with receipt numbers and export to CSV or printable PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs uppercase tracking-wider cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Download CSV Ledger</span>
            </button>

            <button
              onClick={handlePrintLedgerReport}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white font-bold text-xs uppercase tracking-wider shadow cursor-pointer"
            >
              <Printer className="w-4 h-4 text-school-gold" />
              <span>Print / PDF Ledger</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-100 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
              <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Period Type</span>
            </label>
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as 'month' | 'range' | 'all')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="month">Monthly Ledger</option>
              <option value="range">Custom Date Range</option>
              <option value="all">All Time</option>
            </select>
          </div>

          {filterMode === 'month' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Select Month</label>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          )}

          {filterMode === 'range' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">To Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
              <span className="inline-flex items-center gap-1"><Filter className="w-3.5 h-3.5" /> Class</span>
            </label>
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="All">All Classes</option>
              {classes.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="All">All Modes</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Total Collected</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-2">
            ₹{ledger.summary.total_collected.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Receipts Issued</span>
            <Receipt className="w-4 h-4 text-school-blue" />
          </div>
          <div className="text-2xl font-bold text-school-navy mt-2">
            {ledger.summary.total_receipts}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Cash Collection</span>
            <Banknote className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-school-navy mt-2">
            ₹{ledger.summary.cash_total.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>UPI & Bank</span>
            <Smartphone className="w-4 h-4 text-school-emerald" />
          </div>
          <div className="text-2xl font-bold text-school-navy mt-2">
            ₹{(ledger.summary.upi_total + ledger.summary.bank_total).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading fee ledger...</div>
        ) : ledger.entries.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No fee receipts found for the selected time period.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3">Receipt No</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Student</th>
                  <th className="py-3 px-3">Class / Roll</th>
                  <th className="py-3 px-3">Fee Head</th>
                  <th className="py-3 px-3">Mode</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3 text-right">Template</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.entries.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 font-bold text-school-navy">{row.receipt_no}</td>
                    <td className="py-3 px-3 text-slate-600">{row.payment_date}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{row.student_name}</td>
                    <td className="py-3 px-3 text-slate-600">{row.class_name} ({row.section}) • {row.roll_no}</td>
                    <td className="py-3 px-3 text-slate-600">{row.fee_period}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-school-blue text-xs font-semibold">
                        {row.payment_mode}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-700">
                      ₹{row.amount_paid.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setSelectedEntry(row)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-school-navy hover:bg-school-blue text-white text-xs font-semibold cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5 text-school-gold" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Receipt Template Preview */}
      <AnimatePresence>
        {selectedEntry && (
          <FeeReceiptTemplate
            receipt={{
              id: selectedEntry.id,
              receipt_no: selectedEntry.receipt_no,
              student_id: selectedEntry.student_id,
              amount_paid: selectedEntry.amount_paid,
              payment_mode: selectedEntry.payment_mode,
              fee_period: selectedEntry.fee_period,
              payment_date: selectedEntry.payment_date,
              remarks: selectedEntry.remarks,
              collected_by: selectedEntry.collected_by,
            }}
            student={selectedEntry.student_details || {
              full_name: selectedEntry.student_name,
              class_name: selectedEntry.class_name,
              section: selectedEntry.section,
              roll_no: selectedEntry.roll_no,
              admission_no: selectedEntry.admission_no,
              father_name: selectedEntry.father_name,
            }}
            settings={settings}
            onClose={() => setSelectedEntry(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
