import { useState, useEffect } from 'react';
import { Download, Printer, FileSpreadsheet, FileText } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { apiRequest } from '../lib/api';
import { exportToCsv, exportToExcel, exportToPdf } from '../lib/exports';
import { EmptyState } from '../components/EmptyState';

const REPORT_TYPES = [
  { key: 'students', label: 'Total Student Report', endpoint: '/api/students?page=1&pageSize=100' },
  { key: 'departments', label: 'Department-wise Report', endpoint: '/api/modules/departments' },
  { key: 'attendance', label: 'Attendance Report', endpoint: '/api/modules/attendance' },
  { key: 'marks', label: 'Examination Marks Report', endpoint: '/api/modules/examination_marks' },
  { key: 'sports', label: 'Sports Participation Report', endpoint: '/api/modules/sports_registrations' },
  { key: 'skills', label: 'Skill Development Report', endpoint: '/api/modules/student_skill_records' },
  { key: 'transport', label: 'Transportation Report', endpoint: '/api/modules/transport_registrations' },
  { key: 'hostel', label: 'Hostel Report', endpoint: '/api/modules/hostel_allocations' },
  { key: 'placement', label: 'Placement Report', endpoint: '/api/modules/placement_records' },
] as const;

export function ReportsPage() {
  const { user, toast } = usePortal();
  const [reportKey, setReportKey] = useState<string>('students');
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);

  const selected = REPORT_TYPES.find((r) => r.key === reportKey) || REPORT_TYPES[0];

  useEffect(() => {
    if (!user) {
      setRows([]);
      return;
    }
    setLoading(true);
    apiRequest<{ data: Record<string, unknown>[] }>(selected.endpoint)
      .then((res) => setRows(res.data || []))
      .catch((err) => {
        setRows([]);
        toast(err instanceof Error ? err.message : 'Unable to generate report preview.', 'error');
      })
      .finally(() => setLoading(false));
  }, [user, selected.endpoint, toast]);

  const keys =
    rows.length > 0
      ? Object.keys(rows[0])
          .filter((k) => typeof rows[0][k] !== 'object' && k !== 'id')
          .slice(0, 7)
      : [];

  const flatRows = rows.map((r) => {
    const out: Record<string, unknown> = {};
    for (const k of keys) out[k] = r[k] ?? '';
    return out;
  });

  const handleExport = (fmt: 'csv' | 'xlsx' | 'pdf') => {
    if (flatRows.length === 0) {
      toast('No authorized data available for this report yet.', 'info');
      return;
    }
    if (fmt === 'csv') exportToCsv(`${reportKey}_report.csv`, flatRows);
    else if (fmt === 'xlsx') exportToExcel(`${reportKey}_report.xlsx`, selected.label, flatRows);
    else {
      exportToPdf(
        selected.label,
        `${flatRows.length} authorized records`,
        keys.map((k) => k.replace(/_/g, ' ').toUpperCase()),
        flatRows.map((r) => keys.map((k) => String(r[k] ?? '')))
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Preview, print, and export authorized institutional reports in CSV, Excel, or PDF format.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF]"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF]"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel
          </button>
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white text-xs font-medium"
          >
            <FileText className="w-3.5 h-3.5" />
            PDF Report
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF]"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 no-print">
        {REPORT_TYPES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setReportKey(r.key)}
            className={`text-left px-4 py-3 rounded-xl border transition-colors ${
              reportKey === r.key
                ? 'bg-[#10182B] text-white border-[#10182B] dark:bg-[#3867FF] dark:border-[#3867FF]'
                : 'bg-white dark:bg-slate-900 text-[#10182B] dark:text-slate-200 border-[#E4E8F2] dark:border-slate-800 hover:border-[#3867FF]'
            }`}
          >
            <p className="text-xs font-medium">{r.label}</p>
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E8F2] dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">{selected.label}</h2>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {rows.length} rows
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Preparing report preview...</div>
        ) : rows.length === 0 ? (
          <EmptyState
            title="No report data available"
            description={
              user
                ? 'No authorized records currently exist for this report.'
                : 'Connect your Supabase project and sign in to generate live reports.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  {keys.map((k) => (
                    <th key={k} className="px-4 py-2.5 font-medium capitalize whitespace-nowrap">
                      {k.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                {rows.slice(0, 100).map((r, idx) => (
                  <tr key={idx}>
                    {keys.map((k) => (
                      <td key={k} className="px-4 py-2.5 font-mono text-[11px] text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {String(r[k] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
