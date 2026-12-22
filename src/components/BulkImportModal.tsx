import { useState, type ChangeEvent } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Upload, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { downloadStudentTemplate, STUDENT_IMPORT_TEMPLATE_COLUMNS } from '../lib/exports';
import { apiRequest } from '../lib/api';
import { usePortal } from '../context/PortalContext';

interface BulkImportModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ParsedRow {
  [key: string]: string;
}

interface RowValidationIssue {
  index: number;
  message: string;
}

const REQUIRED_FIELDS = ['register_number', 'full_name', 'department_code', 'college_email'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function BulkImportModal({ open, onClose, onSuccess }: BulkImportModalProps) {
  const { user, toast } = usePortal();
  const [rawRows, setRawRows] = useState<ParsedRow[]>([]);
  const [sourceHeaders, setSourceHeaders] = useState<string[]>([]);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});
  const [filename, setFilename] = useState<string>('');
  const [step, setStep] = useState<'upload' | 'map' | 'validate' | 'result'>('upload');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    total: number;
    succeededCount: number;
    failedCount: number;
    failed: { row: number; register_number: string; reason: string }[];
  } | null>(null);

  const reset = () => {
    setRawRows([]);
    setSourceHeaders([]);
    setColumnMap({});
    setFilename('');
    setStep('upload');
    setResult(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const autoMap = (headers: string[]) => {
    const next: Record<string, string> = {};
    for (const target of STUDENT_IMPORT_TEMPLATE_COLUMNS) {
      const normalized = target.toLowerCase().replace(/_/g, '');
      const match = headers.find(
        (h) => h.toLowerCase().replace(/[\s_-]/g, '') === normalized
      );
      if (match) next[target] = match;
    }
    setColumnMap(next);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (ext === 'csv') {
      Papa.parse<ParsedRow>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (parsed) => {
          const headers = parsed.meta.fields || [];
          setSourceHeaders(headers);
          setRawRows(parsed.data || []);
          autoMap(headers);
          setStep('map');
        },
        error: (err) => toast(`Could not read CSV: ${err.message}`, 'error'),
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const wb = XLSX.read(ev.target?.result, { type: 'array' });
          const sheet = wb.Sheets[wb.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
          const stringRows = json.map((r) => {
            const out: ParsedRow = {};
            for (const [k, v] of Object.entries(r)) out[k] = String(v ?? '').trim();
            return out;
          });
          const headers = stringRows.length > 0 ? Object.keys(stringRows[0]) : [];
          setSourceHeaders(headers);
          setRawRows(stringRows);
          autoMap(headers);
          setStep('map');
        } catch (err) {
          toast(err instanceof Error ? err.message : 'Unable to parse Excel file.', 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast('Upload a .csv, .xlsx, or .xls spreadsheet.', 'error');
    }
  };

  const mappedRows: ParsedRow[] = rawRows.map((row) => {
    const out: ParsedRow = {};
    for (const target of STUDENT_IMPORT_TEMPLATE_COLUMNS) {
      const src = columnMap[target];
      out[target] = src ? String(row[src] ?? '').trim() : '';
    }
    return out;
  });

  const validationIssues = (): RowValidationIssue[] => {
    const issues: RowValidationIssue[] = [];
    const seenRegs = new Set<string>();
    const seenEmails = new Set<string>();

    mappedRows.forEach((row, idx) => {
      const errs: string[] = [];
      for (const req of REQUIRED_FIELDS) {
        if (!row[req]) errs.push(`Missing ${req}`);
      }
      if (row.college_email && !EMAIL_RE.test(row.college_email)) {
        errs.push('Invalid college_email');
      }
      if (row.register_number) {
        const key = row.register_number.toLowerCase();
        if (seenRegs.has(key)) errs.push('Duplicate register_number in file');
        seenRegs.add(key);
      }
      if (row.college_email) {
        const key = row.college_email.toLowerCase();
        if (seenEmails.has(key)) errs.push('Duplicate college_email in file');
        seenEmails.add(key);
      }
      if (errs.length > 0) issues.push({ index: idx, message: errs.join('; ') });
    });
    return issues;
  };

  const updateCell = (rowIndex: number, targetField: string, value: string) => {
    const srcField = columnMap[targetField] || targetField;
    setColumnMap((prev) => (prev[targetField] ? prev : { ...prev, [targetField]: srcField }));
    setRawRows((prev) =>
      prev.map((r, i) => (i === rowIndex ? { ...r, [srcField]: value } : r))
    );
  };

  const handleConfirmImport = async () => {
    if (!user) {
      toast('Connect Supabase and sign in before importing student records.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{
        total: number;
        succeededCount: number;
        failedCount: number;
        failed: { row: number; register_number: string; reason: string }[];
      }>('/api/students/import', {
        method: 'POST',
        body: JSON.stringify({ rows: mappedRows }),
      });
      setResult(res);
      setStep('result');
      if (res.succeededCount > 0) {
        toast(`Imported ${res.succeededCount} student records.`, 'success');
        onSuccess();
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Bulk import failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const issues = step === 'validate' ? validationIssues() : [];
  const issueMap = new Map(issues.map((i) => [i.index, i.message]));

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Bulk Student Import"
      subtitle="Upload CSV or Excel spreadsheets, map columns, fix row errors, and commit verified records"
      size="xl"
      footer={
        <>
          {step === 'map' && (
            <button
              type="button"
              onClick={() => setStep('validate')}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white"
            >
              Validate {rawRows.length} rows
            </button>
          )}
          {step === 'validate' && (
            <>
              <button
                type="button"
                onClick={() => setStep('map')}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E8F2] dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                Back to Mapping
              </button>
              <button
                type="button"
                disabled={submitting || !user}
                onClick={() => void handleConfirmImport()}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white disabled:opacity-50"
              >
                {submitting
                  ? 'Importing...'
                  : !user
                  ? 'Connect Supabase to Import'
                  : `Confirm Import (${mappedRows.length} rows)`}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E8F2] dark:border-slate-700 text-slate-600 dark:text-slate-300"
          >
            {step === 'result' ? 'Done' : 'Close'}
          </button>
        </>
      }
    >
      {step === 'upload' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F5F7FC] dark:bg-slate-800/60 border border-[#E4E8F2] dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-[#10182B] dark:text-white">Download Sample Template</p>
              <p className="mt-0.5">Includes all supported personal, academic, contact, and guardian columns.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadStudentTemplate('csv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8F2] dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF]"
              >
                <Download className="w-3.5 h-3.5" />
                CSV Template
              </button>
              <button
                type="button"
                onClick={() => downloadStudentTemplate('xlsx')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8F2] dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF]"
              >
                <Download className="w-3.5 h-3.5" />
                Excel Template
              </button>
            </div>
          </div>

          <label className="flex flex-col items-center justify-center py-12 px-6 border-2 border-dashed border-[#E4E8F2] dark:border-slate-700 rounded-xl cursor-pointer hover:border-[#3867FF] transition-colors bg-white dark:bg-slate-900">
            <Upload className="w-7 h-7 text-[#3867FF] mb-3" />
            <span className="text-sm font-medium text-[#10182B] dark:text-white">
              Select a CSV or Excel file to upload
            </span>
            <span className="text-xs text-slate-500 mt-1">
              Supports .csv, .xlsx, and .xls up to 2,000 rows per import
            </span>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>
      )}

      {step === 'map' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">
              Loaded <span className="font-mono font-semibold">{rawRows.length}</span> rows from{' '}
              <span className="font-mono">{filename}</span>
            </span>
            <button
              type="button"
              onClick={reset}
              className="text-[#3867FF] hover:underline"
            >
              Choose another file
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {STUDENT_IMPORT_TEMPLATE_COLUMNS.slice(0, 15).map((target) => (
              <div key={target} className="space-y-1">
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  {target} {REQUIRED_FIELDS.includes(target) ? '*' : ''}
                </label>
                <select
                  value={columnMap[target] || ''}
                  onChange={(e) => setColumnMap((prev) => ({ ...prev, [target]: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="">— Skip column —</option>
                  {sourceHeaders.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 'validate' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {mappedRows.length - issues.length} valid rows
            </span>
            {issues.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400 font-medium">
                <AlertCircle className="w-4 h-4" />
                {issues.length} rows with issues (edit inline below before import)
              </span>
            )}
          </div>

          <div className="overflow-x-auto border border-[#E4E8F2] dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">Register No.</th>
                  <th className="px-3 py-2 font-medium">Full Name</th>
                  <th className="px-3 py-2 font-medium">Dept</th>
                  <th className="px-3 py-2 font-medium">College Email</th>
                  <th className="px-3 py-2 font-medium">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                {mappedRows.slice(0, 100).map((row, idx) => {
                  const errText = issueMap.get(idx);
                  return (
                    <tr
                      key={idx}
                      className={errText ? 'bg-red-50/50 dark:bg-red-950/20' : ''}
                    >
                      <td className="px-3 py-2 font-mono text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-1.5">
                        <input
                          value={row.register_number}
                          onChange={(e) => updateCell(idx, 'register_number', e.target.value)}
                          className="w-28 px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#3867FF] bg-transparent font-mono"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          value={row.full_name}
                          onChange={(e) => updateCell(idx, 'full_name', e.target.value)}
                          className="w-40 px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#3867FF] bg-transparent"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          value={row.department_code}
                          onChange={(e) => updateCell(idx, 'department_code', e.target.value)}
                          className="w-20 px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#3867FF] bg-transparent font-mono"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          value={row.college_email}
                          onChange={(e) => updateCell(idx, 'college_email', e.target.value)}
                          className="w-48 px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#3867FF] bg-transparent"
                        />
                      </td>
                      <td className="px-3 py-2 text-[11px]">
                        {errText ? (
                          <span className="text-red-600 dark:text-red-400">{errText}</span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400">Ready</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500">
            Showing first 100 rows for inline review. Invalid rows are never silently skipped; the server reports row-level failures if any remain.
          </p>
        </div>
      )}

      {step === 'result' && result && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-xl bg-[#F5F7FC] dark:bg-slate-800">
              <p className="text-xs text-slate-500">Total Submitted</p>
              <p className="font-mono text-2xl font-semibold tabular-nums mt-1">{result.total}</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
              <p className="text-xs text-emerald-700 dark:text-emerald-300">Imported</p>
              <p className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">
                {result.succeededCount}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30">
              <p className="text-xs text-red-700 dark:text-red-300">Failed</p>
              <p className="font-mono text-2xl font-semibold text-red-700 dark:text-red-300 tabular-nums mt-1">
                {result.failedCount}
              </p>
            </div>
          </div>

          {result.failed.length > 0 && (
            <div className="max-h-56 overflow-y-auto border border-[#E4E8F2] dark:border-slate-800 rounded-xl divide-y divide-[#E4E8F2] dark:divide-slate-800 text-xs">
              {result.failed.map((f, i) => (
                <div key={i} className="px-4 py-2.5 flex items-start justify-between gap-4">
                  <span className="font-mono text-slate-600 dark:text-slate-300 shrink-0">
                    Row {f.row} ({f.register_number})
                  </span>
                  <span className="text-red-600 dark:text-red-400 text-right">{f.reason}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
