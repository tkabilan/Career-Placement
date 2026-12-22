import { useState, useEffect } from 'react';
import { RefreshCw, Download, Copy, Check, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { apiRequest } from '../lib/api';

const INTEGRATION_MODULES = [
  { studentModule: 'EduSmart', tables: 'students, courses, subjects, timetables, attendance, examinations, examination_marks' },
  { studentModule: 'SportSphere', tables: 'sports, teams, sports_registrations, tournaments' },
  { studentModule: 'SkillForge', tables: 'skills, skill_courses, student_skill_records' },
  { studentModule: 'TransitSmart', tables: 'drivers, buses, bus_routes, bus_stops, transport_registrations' },
  { studentModule: 'HostelConnect', tables: 'hostels, hostel_rooms, hostel_allocations, hostel_complaints, hostel_leave_requests, hostel_visitors, hostel_menus' },
  { studentModule: 'CareerPath', tables: 'companies, internships, placement_records' },
];

export function SettingsPage() {
  const { config, configLoading, refreshConfig, toast } = usePortal();
  const [selectedFile, setSelectedFile] = useState<'001_campus_connect_schema.sql' | '002_rls_and_triggers.sql'>('001_campus_connect_schema.sql');
  const [sql, setSql] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiRequest<{ sql: string }>(`/api/schema/migrations/${selectedFile}`)
      .then((res) => setSql(res.sql))
      .catch(() => setSql('-- Unable to load SQL migration preview.'));
  }, [selectedFile]);

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      toast('SQL migration copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Copy failed. Select the SQL text manually.', 'error');
    }
  };

  const downloadSql = () => {
    const blob = new Blob([sql], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const checks = [
    { label: 'SUPABASE_URL', ok: Boolean(config?.hasUrl) },
    { label: 'SUPABASE_ANON_KEY', ok: Boolean(config?.hasAnonKey) },
    { label: 'SUPABASE_SERVICE_ROLE_KEY (server only)', ok: Boolean(config?.hasServiceRole) },
    { label: 'Database reachable', ok: Boolean(config?.databaseReachable) },
    { label: 'Core schema tables detected', ok: Boolean(config?.schemaReady) },
    { label: 'Google Maps API key (optional GPS route map)', ok: Boolean(config?.mapsConfigured) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
            Settings &amp; Supabase Integration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Verify shared database connectivity, review SQL migrations, and inspect student portal compatibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshConfig()}
          disabled={configLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF] shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${configLoading ? 'animate-spin' : ''}`} />
          Recheck Connection
        </button>
      </div>

      {/* Environment Readiness */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
        <h2 className="text-sm font-semibold text-[#10182B] dark:text-white mb-4">
          Connection Readiness
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {checks.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between px-4 py-3 rounded-lg bg-[#F5F7FC] dark:bg-slate-800/70"
            >
              <span className="font-mono text-[11px] text-slate-700 dark:text-slate-200">
                {c.label}
              </span>
              {c.ok ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <XCircle className="w-3.5 h-3.5" />
                  Missing
                </span>
              )}
            </div>
          ))}
        </div>
        {config?.schemaNote && (
          <p className="mt-3 text-[11px] text-amber-700 dark:text-amber-300 font-mono">
            Last database note: {config.schemaNote}
          </p>
        )}
      </div>

      {/* Existing Student Application Compatibility Matrix */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              CAMPUS CONNECT Student Portal Integration Map
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Shared PostgreSQL tables powering both the admin portal and student application.
            </p>
          </div>
          <a
            href={config?.studentPortalUrl || 'https://campus-connect-1-ivory.vercel.app/'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3867FF] hover:underline shrink-0"
          >
            Open Student App
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F5F7FC] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-2.5 font-medium">Student App Module</th>
                <th className="px-4 py-2.5 font-medium">Shared Supabase Tables</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
              {INTEGRATION_MODULES.map((m) => (
                <tr key={m.studentModule}>
                  <td className="px-4 py-2.5 font-medium text-[#10182B] dark:text-slate-100 whitespace-nowrap">
                    {m.studentModule}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {m.tables}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SQL Migrations Viewer */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              PostgreSQL Migrations &amp; RLS Policies
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Non-destructive migrations using <span className="font-mono">CREATE TABLE IF NOT EXISTS</span>.
              Review table names against your existing Supabase schema before executing.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copySql}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8F2] dark:border-slate-700 text-xs font-medium hover:border-[#3867FF]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              Copy SQL
            </button>
            <button
              type="button"
              onClick={downloadSql}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5F7FC] dark:bg-slate-800 rounded-lg w-fit">
          {(['001_campus_connect_schema.sql', '002_rls_and_triggers.sql'] as const).map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => setSelectedFile(file)}
              className={`px-3 py-1.5 text-[11px] font-mono rounded-md ${
                selectedFile === file
                  ? 'bg-white dark:bg-slate-900 text-[#10182B] dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              {file}
            </button>
          ))}
        </div>

        <pre className="p-4 rounded-lg bg-[#10182B] text-slate-200 text-[11px] font-mono overflow-auto max-h-96 leading-relaxed">
          {sql}
        </pre>
      </div>
    </div>
  );
}
