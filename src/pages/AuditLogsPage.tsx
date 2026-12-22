import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { apiRequest } from '../lib/api';
import { exportToCsv } from '../lib/exports';
import { EmptyState } from '../components/EmptyState';
import type { AuditLogItem } from '../lib/types';

export function AuditLogsPage() {
  const { user, toast } = usePortal();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [entityFilter, setEntityFilter] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setLogs([]);
      return;
    }
    setLoading(true);
    const q = entityFilter ? `?entity_type=${encodeURIComponent(entityFilter)}` : '';
    apiRequest<{ data: AuditLogItem[] }>(`/api/audit-logs${q}`)
      .then((res) => setLogs(res.data || []))
      .catch((err) => toast(err instanceof Error ? err.message : 'Unable to fetch audit logs.', 'error'))
      .finally(() => setLoading(false));
  }, [user, entityFilter, toast]);

  const handleExport = () => {
    if (logs.length === 0) {
      toast('No audit log entries to export.', 'info');
      return;
    }
    exportToCsv(
      'audit_logs.csv',
      logs.map((l) => ({
        Timestamp: l.created_at,
        Actor: l.actor_email || l.actor_id || '',
        Role: l.actor_role,
        Action: l.action,
        Entity: l.entity_type,
        'Entity ID': l.entity_id || '',
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
            Audit Logs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Append-only administrative activity history enforced by PostgreSQL triggers. Logs cannot be edited or deleted.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF] shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="">All Entities</option>
          {['students', 'departments', 'attendance', 'examination_marks', 'staff', 'announcements', 'profiles'].map(
            (ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            )
          )}
        </select>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <EmptyState
            title="No audit log entries yet"
            description={
              user
                ? 'Student creations, updates, attendance changes, marks edits, imports, and sign-ins are recorded automatically.'
                : 'Connect Supabase and sign in as a Super or College Administrator to inspect immutable audit logs.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-slate-800 border-b border-[#E4E8F2] dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium">Actor</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Entity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-mono text-[11px] tabular-nums whitespace-nowrap">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">{l.actor_email || l.actor_id || '—'}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{l.actor_role}</td>
                    <td className="px-4 py-3 font-mono text-[11px] font-medium text-[#3867FF]">
                      {l.action}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                      {l.entity_type} {l.entity_id ? `· ${l.entity_id.slice(0, 8)}` : ''}
                    </td>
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
