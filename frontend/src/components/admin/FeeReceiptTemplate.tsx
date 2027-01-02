import React from 'react';
import { Printer, Download, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { FeePaymentRecord, StudentRecord, getFeeUptoLabel } from '../../services/api';
import { LiveSchoolSettings } from '../../context/SchoolSettingsContext';

interface FeeReceiptTemplateProps {
  receipt: FeePaymentRecord;
  student: Partial<StudentRecord>;
  settings: LiveSchoolSettings;
  onClose: () => void;
}

/** Converts an integer rupee amount into Indian English words (e.g. 6000 -> Six Thousand Rupees Only). */
function numberToIndianWords(num: number): string {
  const n = Math.floor(Math.abs(num));
  if (n === 0) return 'Zero Rupees Only';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (x: number): string => {
    if (x < 20) return ones[x];
    return tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : '');
  };

  const threeDigits = (x: number): string => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigits(rem) : '');
  };

  let words = '';
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  if (crore) words += threeDigits(crore) + ' Crore ';
  if (lakh) words += twoDigits(lakh) + ' Lakh ';
  if (thousand) words += twoDigits(thousand) + ' Thousand ';
  if (rest) words += threeDigits(rest);

  return words.trim() + ' Rupees Only';
}

interface FeeBreakdownRow {
  label: string;
  amount: number;
  isDiscount?: boolean;
}

function getFeeBreakdownRows(student: Partial<StudentRecord>): FeeBreakdownRow[] {
  const rows: FeeBreakdownRow[] = [];
  const tuition = Number(student.tuition_fee || 0);
  const transport = Number(student.transport_fee || 0);
  const dress = Number(student.dress_fee || 0);
  const admission = Number(student.admission_fee || 0);
  const additional = Number(student.additional_charges || 0);
  const prevDebt = Number(student.previous_year_debt || 0);
  const concession = Number(student.concession || 0);

  if (tuition > 0 || student.annual_fee !== undefined) {
    rows.push({ label: 'Tuition Fee (Annual)', amount: tuition });
  }
  if (transport > 0 || student.uses_transport) {
    rows.push({
      label: `Transport / Bus Fee${student.village_name ? ` (${student.village_name})` : ''}`,
      amount: transport,
    });
  }
  if (dress > 0) {
    rows.push({ label: 'Dress / Uniform Fee', amount: dress });
  }
  if (admission > 0) {
    rows.push({ label: 'Admission Charges', amount: admission });
  }
  if (additional > 0) {
    rows.push({
      label: `Additional Charges${student.additional_charges_note ? ` (${student.additional_charges_note})` : ''}`,
      amount: additional,
    });
  }
  if (prevDebt > 0) {
    rows.push({ label: 'Previous Year Pending Debt', amount: prevDebt });
  }
  return rows;
}

function getFamilyConcessionSummary(student: Partial<StudentRecord>): { amount: number; label: string } {
  const selfConc = Number(student.concession || 0);
  const sibs = student.siblings || [];
  const sibWithConc = sibs.find((sb) => Number(sb.concession || 0) > 0);
  const sibConc = sibs.reduce((sum, sb) => sum + Number(sb.concession || 0), 0);
  const totalConc = selfConc + sibConc;

  let note = '';
  if (selfConc > 0) {
    note = student.concession_note ? ` (${student.concession_note})` : '';
  } else if (sibWithConc) {
    note = ` (on ${sibWithConc.full_name})`;
  }
  return {
    amount: totalConc,
    label: `Less: Concession${note}`,
  };
}

function formatOtherFees(s: {
  dress_fee?: number;
  admission_fee?: number;
  additional_charges?: number;
  previous_year_debt?: number;
}): string {
  const net =
    Number(s.dress_fee || 0) +
    Number(s.admission_fee || 0) +
    Number(s.additional_charges || 0) +
    Number(s.previous_year_debt || 0);
  if (net === 0) return '₹0';
  return net < 0 ? `-₹${Math.abs(net).toLocaleString('en-IN')}` : `₹${net.toLocaleString('en-IN')}`;
}

function escHtml(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStandaloneReceiptHtml(
  receipt: FeePaymentRecord,
  student: Partial<StudentRecord>,
  settings: LiveSchoolSettings
): string {
  const amount = Number(receipt.amount_paid || 0);
  const amountWords = numberToIndianWords(amount);
  const logoUrl = `${window.location.origin}/logo.png`;
  const siblings = student.siblings || [];
  const hasSiblings = siblings.length > 0;
  const breakdownRows = getFeeBreakdownRows(student);
  const totalPayable = hasSiblings
    ? Number(student.family_total_fee ?? student.annual_fee ?? 0)
    : Number(student.annual_fee ?? 0);
  const totalPaid = hasSiblings
    ? Number(student.family_total_paid ?? student.total_paid ?? amount)
    : Number(student.total_paid ?? amount);
  const previousPaid = Math.max(0, totalPaid - amount);
  const netBalance = hasSiblings
    ? Number(student.family_balance_due ?? student.balance_due ?? 0)
    : Number(student.balance_due ?? 0);
  const feeUptoLabel = (receipt.fee_upto || '').trim() || getFeeUptoLabel(student);
  const uptoSuffix = feeUptoLabel ? ` (${feeUptoLabel})` : '';
  const hasBreakdown = student.annual_fee !== undefined && breakdownRows.length > 0;

  let srCounter = 1;
  const breakdownHtml = hasBreakdown
    ? breakdownRows
        .map((row) => {
          const sr = String(srCounter++).padStart(2, '0');
          return `<tr>
            <td style="padding:8px 14px;font-size:12px;color:#64748b;border-bottom:1px solid #f1f5f9;">${sr}</td>
            <td style="padding:8px 14px;font-size:12.5px;color:${row.isDiscount ? '#047857' : '#1e293b'};border-bottom:1px solid #f1f5f9;">${escHtml(row.label)}</td>
            <td style="padding:8px 14px;font-size:12.5px;text-align:right;font-weight:600;color:${row.isDiscount ? '#047857' : '#0f2537'};border-bottom:1px solid #f1f5f9;">${row.isDiscount ? '-' : ''}&#8377;${row.amount.toLocaleString('en-IN')}</td>
          </tr>`;
        })
        .join('')
    : '';

  const siblingsRowsHtml = hasSiblings
    ? siblings
        .map((sb) => {
          const sr = String(srCounter++).padStart(2, '0');
          const sbGrossFee = Number(sb.annual_fee || 0) + Number(sb.concession || 0);
          const parts: string[] = [];
          if (Number(sb.tuition_fee || 0) > 0) parts.push(`Tuition &#8377;${Number(sb.tuition_fee).toLocaleString('en-IN')}`);
          if (Number(sb.transport_fee || 0) > 0) parts.push(`Transport &#8377;${Number(sb.transport_fee).toLocaleString('en-IN')}`);
          const otherTxt = formatOtherFees(sb);
          if (otherTxt !== '₹0') parts.push(`Other ${otherTxt}`);
          return `<tr>
            <td style="padding:8px 14px;font-size:12px;color:#64748b;border-bottom:1px solid #f1f5f9;">${sr}</td>
            <td style="padding:8px 14px;font-size:12.5px;color:#1e293b;border-bottom:1px solid #f1f5f9;">
              <strong>Sibling: ${escHtml(sb.full_name)}</strong> (${escHtml(sb.class_name)} ${escHtml(sb.section)} &bull; Roll ${escHtml(sb.roll_no)})
              ${parts.length > 0 ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${parts.join(' &bull; ')}</div>` : ''}
            </td>
            <td style="padding:8px 14px;font-size:12.5px;text-align:right;font-weight:600;color:#0f2537;border-bottom:1px solid #f1f5f9;">&#8377;${sbGrossFee.toLocaleString('en-IN')}</td>
          </tr>`;
        })
        .join('')
    : '';

  const familyConcession = getFamilyConcessionSummary(student);
  const concessionRowHtml =
    student.annual_fee !== undefined && familyConcession.amount > 0
      ? `<tr>
          <td style="padding:8px 14px;font-size:12px;color:#64748b;border-bottom:1px solid #f1f5f9;">${String(srCounter++).padStart(2, '0')}</td>
          <td style="padding:8px 14px;font-size:12.5px;color:#047857;font-weight:500;border-bottom:1px solid #f1f5f9;">${escHtml(familyConcession.label)}</td>
          <td style="padding:8px 14px;font-size:12.5px;text-align:right;font-weight:600;color:#047857;border-bottom:1px solid #f1f5f9;">-&#8377;${familyConcession.amount.toLocaleString('en-IN')}</td>
        </tr>`
      : '';

  const totalPayableHtml =
    student.annual_fee !== undefined
      ? `<tr style="background:#f1f5f9;">
          <td colspan="2" style="padding:10px 14px;font-weight:800;font-size:13px;color:#0f2537;border-top:1.5px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">${hasSiblings ? 'Total Fee to be Paid (Combined Family)' : 'Total Fee to be Paid'}${escHtml(uptoSuffix)}</td>
          <td style="padding:10px 14px;text-align:right;font-weight:800;font-size:13.5px;color:#0f2537;border-top:1.5px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">&#8377;${totalPayable.toLocaleString('en-IN')}</td>
        </tr>`
      : '';

  const previousPaidHtml =
    student.annual_fee !== undefined && previousPaid > 0
      ? `<tr>
          <td colspan="2" style="padding:8px 14px;font-size:12px;color:#475569;border-bottom:1px solid #f1f5f9;">Previously Paid (Before This Receipt)</td>
          <td style="padding:8px 14px;text-align:right;font-weight:600;font-size:12.5px;color:#065f46;border-bottom:1px solid #f1f5f9;">-&#8377;${previousPaid.toLocaleString('en-IN')}</td>
        </tr>`
      : '';

  const balanceHtml =
    student.balance_due !== undefined
      ? `<tr style="background:#fffbeb;">
          <td colspan="2" style="padding:11px 14px;font-weight:800;font-size:13px;color:#b45309;border-top:1.5px solid #fde68a;">${hasSiblings ? 'Net Family Balance Left' : 'Net Balance Left'}${escHtml(uptoSuffix)}</td>
          <td style="padding:11px 14px;text-align:right;font-weight:800;font-size:14px;color:#b45309;border-top:1.5px solid #fde68a;">&#8377;${netBalance.toLocaleString('en-IN')}</td>
        </tr>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Fee Receipt - ${receipt.receipt_no}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #0f2537;
      background: #f8fafc;
    }
    .receipt-sheet {
      max-width: 760px;
      margin: 0 auto;
      background: #ffffff;
      border: 2px solid #0f2537;
      border-radius: 12px;
      overflow: hidden;
    }
    .top-band {
      height: 8px;
      background: linear-gradient(90deg, #0f2537 0%, #1e4e8c 60%, #d6ad60 100%);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 22px 26px;
      border-bottom: 2px solid #0f2537;
      background: #fdfbf7;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand img {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      object-fit: contain;
      border: 2px solid #d6ad60;
      padding: 2px;
      background: #fff;
    }
    .brand h1 {
      margin: 0;
      font-size: 22px;
      font-family: Georgia, serif;
      color: #0f2537;
    }
    .brand p {
      margin: 3px 0 0;
      font-size: 11px;
      color: #475569;
    }
    .receipt-badge {
      text-align: right;
    }
    .receipt-badge .pill {
      display: inline-block;
      background: #0f2537;
      color: #d6ad60;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 999px;
    }
    .receipt-badge .no {
      margin-top: 8px;
      font-size: 14px;
      font-weight: 800;
      color: #0f2537;
    }
    .receipt-badge .session {
      margin-top: 2px;
      font-size: 11px;
      color: #64748b;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 24px;
      padding: 18px 26px;
      font-size: 12.5px;
      border-bottom: 1px solid #e2e8f0;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px dashed #e2e8f0;
      padding-bottom: 5px;
    }
    .meta-label { color: #64748b; font-weight: 600; }
    .meta-val { color: #0f2537; font-weight: 700; }
    .table-wrap { padding: 18px 26px; }
    table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
    }
    th {
      background: #0f2537;
      color: #ffffff;
      text-align: left;
      padding: 10px 14px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.7px;
    }
    .words-box {
      margin-top: 14px;
      padding: 10px 14px;
      background: #f8fafc;
      border-left: 4px solid #d6ad60;
      font-size: 12px;
    }
    .signatures {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding: 36px 26px 22px;
      font-size: 11.5px;
      color: #475569;
    }
    .sig-line {
      width: 190px;
      border-top: 1px solid #64748b;
      padding-top: 6px;
      text-align: center;
      font-weight: 600;
    }
    .footer-note {
      background: #f1f5f9;
      padding: 10px 26px;
      font-size: 10.5px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      border-top: 1px solid #e2e8f0;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .receipt-sheet { border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="receipt-sheet">
    <div class="top-band"></div>
    <div class="header">
      <div class="brand">
        <img src="${logoUrl}" alt="School Logo" />
        <div>
          <h1>${escHtml(settings.school_name)}</h1>
          <p>${escHtml(settings.address)}</p>
          <p>Email: ${escHtml(settings.email)} &bull; Phone: ${escHtml(settings.phone)}</p>
        </div>
      </div>
      <div class="receipt-badge">
        <span class="pill">Official Fee Receipt</span>
        <div class="no">${escHtml(receipt.receipt_no)}</div>
        <div class="session">Session: ${escHtml(settings.academic_year)}</div>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-row"><span class="meta-label">Student Name</span><span class="meta-val">${escHtml(student.full_name || '—')}</span></div>
      <div class="meta-row"><span class="meta-label">Receipt Date</span><span class="meta-val">${escHtml(receipt.payment_date)}</span></div>
      <div class="meta-row"><span class="meta-label">Class &amp; Section</span><span class="meta-val">${escHtml(student.class_name || '—')} (${escHtml(student.section || 'A')})</span></div>
      <div class="meta-row"><span class="meta-label">Roll Number</span><span class="meta-val">${escHtml(student.roll_no || '—')}</span></div>
      <div class="meta-row"><span class="meta-label">Admission No</span><span class="meta-val">${escHtml(student.admission_no || '—')}</span></div>
      <div class="meta-row"><span class="meta-label">Father's Name</span><span class="meta-val">${escHtml(student.father_name || '—')}</span></div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th style="width:60px;">Sr.</th>
            <th>Fee Particulars &amp; Breakdown (${escHtml(receipt.payment_mode)})</th>
            <th style="text-align:right;width:150px;">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          ${breakdownHtml}
          ${siblingsRowsHtml}
          ${concessionRowHtml}
          ${totalPayableHtml}
          ${previousPaidHtml}
          <tr style="background:#ecfdf5;">
            <td style="padding:11px 14px;font-size:12px;font-weight:700;color:#065f46;">Paid</td>
            <td style="padding:11px 14px;font-size:13px;color:#065f46;">
              <strong>Receiving Amount &mdash; ${escHtml(receipt.fee_period)}</strong>
              <div style="font-size:11px;color:#047857;margin-top:2px;">Mode: ${escHtml(receipt.payment_mode)}${receipt.remarks ? ` &bull; ${escHtml(receipt.remarks)}` : ''}</div>
            </td>
            <td style="padding:11px 14px;text-align:right;font-weight:800;font-size:15px;color:#065f46;">${student.annual_fee !== undefined ? '-' : ''}&#8377;${amount.toLocaleString('en-IN')}</td>
          </tr>
          ${balanceHtml}
        </tbody>
      </table>

      <div class="words-box">
        <strong>Receiving Amount in Words:</strong> ${amountWords}
      </div>
    </div>

    <div class="signatures">
      <div>
        <div>Collected By: <strong>${receipt.collected_by || 'Accounts Office'}</strong></div>
        <div style="margin-top:4px;font-size:10.5px;">Mode: ${receipt.payment_mode}</div>
      </div>
      <div class="sig-line">Authorized Signatory &amp; Stamp</div>
    </div>

    <div class="footer-note">
      <span>${settings.school_name} &bull; ${settings.tagline}</span>
      <span>Computer-generated official fee receipt</span>
    </div>
  </div>
</body>
</html>`;
}

export const FeeReceiptTemplate: React.FC<FeeReceiptTemplateProps> = ({
  receipt,
  student,
  settings,
  onClose,
}) => {
  const amount = Number(receipt.amount_paid || 0);
  const amountWords = numberToIndianWords(amount);
  const siblings = student.siblings || [];
  const hasSiblings = siblings.length > 0;
  const breakdownRows = getFeeBreakdownRows(student);
  const familyConcession = getFamilyConcessionSummary(student);
  const hasBreakdown = student.annual_fee !== undefined && breakdownRows.length > 0;
  const totalPayable = hasSiblings
    ? Number(student.family_total_fee ?? student.annual_fee ?? 0)
    : Number(student.annual_fee ?? 0);
  const totalPaid = hasSiblings
    ? Number(student.family_total_paid ?? student.total_paid ?? amount)
    : Number(student.total_paid ?? amount);
  const previousPaid = Math.max(0, totalPaid - amount);
  const netBalance = hasSiblings
    ? Number(student.family_balance_due ?? student.balance_due ?? 0)
    : Number(student.balance_due ?? 0);
  const feeUptoLabel = (receipt.fee_upto || '').trim() || getFeeUptoLabel(student);
  const uptoSuffix = feeUptoLabel ? ` (${feeUptoLabel})` : '';

  const handlePrintTemplate = () => {
    const html = buildStandaloneReceiptHtml(receipt, student, settings);
    const printWin = window.open('', '_blank', 'width=860,height=720');
    if (!printWin) return;
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 350);
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneReceiptHtml(receipt, student, settings);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Fee_Receipt_${receipt.receipt_no}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border-2 border-school-navy overflow-hidden my-6"
      >
        {/* Top Accent Strip */}
        <div className="h-2 bg-gradient-to-r from-school-navy via-school-blue to-school-gold" />

        {/* Template Preview Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-school-navy pb-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo.png"
                alt="School Logo"
                className="w-16 h-16 rounded-full object-contain border-2 border-school-gold p-0.5 bg-white flex-shrink-0"
              />
              <div>
                <h3 className="font-serif text-xl font-bold text-school-navy">{settings.school_name}</h3>
                <p className="text-[11px] text-slate-500">{settings.address}</p>
                <p className="text-[11px] text-slate-500">{settings.email} • {settings.phone}</p>
              </div>
            </div>
            <div className="sm:text-right">
              <span className="inline-block px-3 py-1 rounded-full bg-school-navy text-school-gold text-[10px] font-bold uppercase tracking-wider">
                Official Fee Receipt
              </span>
              <p className="text-sm font-extrabold text-school-navy mt-1.5">{receipt.receipt_no}</p>
              <p className="text-[11px] text-slate-500">Session: {settings.academic_year}</p>
            </div>
          </div>

          {/* Student Particulars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs bg-slate-50/80 p-4 rounded-xl border border-slate-200/80">
            <div className="flex justify-between border-b border-dashed border-slate-200 pb-1">
              <span className="text-slate-500">Student Name</span>
              <strong className="text-school-navy">{student.full_name}</strong>
            </div>
            <div className="flex justify-between border-b border-dashed border-slate-200 pb-1">
              <span className="text-slate-500">Receipt Date</span>
              <strong className="text-school-navy">{receipt.payment_date}</strong>
            </div>
            <div className="flex justify-between border-b border-dashed border-slate-200 pb-1">
              <span className="text-slate-500">Class & Section</span>
              <strong className="text-school-navy">{student.class_name} ({student.section})</strong>
            </div>
            <div className="flex justify-between border-b border-dashed border-slate-200 pb-1">
              <span className="text-slate-500">Roll No</span>
              <strong className="text-school-navy">{student.roll_no}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Admission No</span>
              <strong className="text-school-navy">{student.admission_no}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Father's Name</span>
              <strong className="text-school-navy">{student.father_name || '—'}</strong>
            </div>
          </div>

          {/* Single Unified Calculating Fee Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 bg-school-navy text-white text-[11px] font-bold uppercase tracking-wider px-4 py-2.5">
              <div className="col-span-2">Sr.</div>
              <div className="col-span-7">Fee Particulars &amp; Breakdown ({receipt.payment_mode})</div>
              <div className="col-span-3 text-right">Amount</div>
            </div>

            {hasBreakdown &&
              breakdownRows.map((row, idx) => (
                <div
                  key={row.label}
                  className="grid grid-cols-12 px-4 py-2 text-xs border-b border-slate-100 items-center bg-white"
                >
                  <div className="col-span-2 text-slate-400 font-semibold">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className={`col-span-7 ${row.isDiscount ? 'text-emerald-700 font-medium' : 'text-slate-700'}`}>
                    {row.label}
                  </div>
                  <div className={`col-span-3 text-right font-semibold ${row.isDiscount ? 'text-emerald-700' : 'text-school-navy'}`}>
                    {row.isDiscount ? '-' : ''}₹{row.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}

            {hasSiblings &&
              siblings.map((sb, idx) => {
                const sr = String((hasBreakdown ? breakdownRows.length : 0) + idx + 1).padStart(2, '0');
                const sbGrossFee = Number(sb.annual_fee || 0) + Number(sb.concession || 0);
                const parts: string[] = [];
                if (Number(sb.tuition_fee || 0) > 0) parts.push(`Tuition ₹${Number(sb.tuition_fee).toLocaleString('en-IN')}`);
                if (Number(sb.transport_fee || 0) > 0) parts.push(`Transport ₹${Number(sb.transport_fee).toLocaleString('en-IN')}`);
                const otherTxt = formatOtherFees(sb);
                if (otherTxt !== '₹0') parts.push(`Other ${otherTxt}`);
                return (
                  <div
                    key={sb.id}
                    className="grid grid-cols-12 px-4 py-2 text-xs border-b border-slate-100 items-center bg-white"
                  >
                    <div className="col-span-2 text-slate-400 font-semibold">{sr}</div>
                    <div className="col-span-7">
                      <div className="font-semibold text-school-navy">
                        Sibling: {sb.full_name} ({sb.class_name} {sb.section} • {sb.roll_no})
                      </div>
                      {parts.length > 0 && <div className="text-[10px] text-slate-500">{parts.join(' • ')}</div>}
                    </div>
                    <div className="col-span-3 text-right font-semibold text-school-navy">
                      ₹{sbGrossFee.toLocaleString('en-IN')}
                    </div>
                  </div>
                );
              })}

            {student.annual_fee !== undefined && familyConcession.amount > 0 && (
              <div className="grid grid-cols-12 px-4 py-2 text-xs border-b border-slate-100 items-center bg-white">
                <div className="col-span-2 text-slate-400 font-semibold">
                  {String((hasBreakdown ? breakdownRows.length : 0) + siblings.length + 1).padStart(2, '0')}
                </div>
                <div className="col-span-7 text-emerald-700 font-medium">{familyConcession.label}</div>
                <div className="col-span-3 text-right font-semibold text-emerald-700">
                  -₹{familyConcession.amount.toLocaleString('en-IN')}
                </div>
              </div>
            )}

            {student.annual_fee !== undefined && (
              <div className="grid grid-cols-12 px-4 py-2.5 bg-slate-100 text-school-navy font-bold text-xs border-b border-slate-200">
                <div className="col-span-9">
                  {hasSiblings ? 'Total Fee to be Paid (Combined Family)' : 'Total Fee to be Paid'}{uptoSuffix}
                </div>
                <div className="col-span-3 text-right">₹{totalPayable.toLocaleString('en-IN')}</div>
              </div>
            )}

            {student.annual_fee !== undefined && previousPaid > 0 && (
              <div className="grid grid-cols-12 px-4 py-2 bg-white text-slate-600 text-xs border-b border-slate-100">
                <div className="col-span-9">Previously Paid (Before This Receipt)</div>
                <div className="col-span-3 text-right font-semibold text-emerald-700">
                  -₹{previousPaid.toLocaleString('en-IN')}
                </div>
              </div>
            )}

            <div className="grid grid-cols-12 px-4 py-3 bg-emerald-50/80 text-emerald-800 items-center text-sm">
              <div className="col-span-2 text-xs font-bold uppercase">Paid</div>
              <div className="col-span-7">
                <div className="font-bold">Receiving Amount — {receipt.fee_period}</div>
                {receipt.remarks && <div className="text-[11px] text-emerald-700">{receipt.remarks}</div>}
              </div>
              <div className="col-span-3 text-right font-extrabold">
                {student.annual_fee !== undefined ? '-' : ''}₹{amount.toLocaleString('en-IN')}
              </div>
            </div>

            {student.balance_due !== undefined && (
              <div className="grid grid-cols-12 px-4 py-2.5 bg-amber-50/70 text-amber-800 text-xs border-t border-amber-200/80 font-bold">
                <div className="col-span-9">
                  {hasSiblings ? 'Net Family Balance Left' : 'Net Balance Left'}{uptoSuffix}
                </div>
                <div className="col-span-3 text-right text-sm">
                  ₹{netBalance.toLocaleString('en-IN')}
                </div>
              </div>
            )}
          </div>

          <div className="px-4 py-2.5 bg-slate-50 border-l-4 border-school-gold text-xs text-slate-700">
            <strong>Receiving Amount in Words:</strong> {amountWords}
          </div>

          <div className="pt-4 flex items-end justify-between text-xs text-slate-500 border-t border-slate-200">
            <div>Collected By: <strong className="text-school-navy">{receipt.collected_by || 'Accounts Office'}</strong></div>
            <div className="text-right">
              <div className="w-40 border-t border-slate-400 pt-1 text-center font-semibold text-school-navy">
                Authorized Signatory
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-school-navy text-school-navy text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4 text-school-blue" />
              <span>Download Template</span>
            </button>
            <button
              onClick={handlePrintTemplate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy hover:bg-school-blue text-white text-xs font-bold uppercase tracking-wider shadow cursor-pointer"
            >
              <Printer className="w-4 h-4 text-school-gold" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
