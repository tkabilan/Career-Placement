import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Plus, Search, Download, Edit3, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { usePortal } from '../context/PortalContext';
import { exportToCsv } from '../lib/exports';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';
import { EmptyState } from './EmptyState';

export interface FieldSpec {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'email' | 'date' | 'time' | 'textarea' | 'select' | 'boolean';
  required?: boolean;
  options?: { label: string; value: string }[];
  placeholder?: string;
  defaultValue?: string | number | boolean;
}

export interface ColumnSpec {
  key: string;
  label: string;
  mono?: boolean;
  format?: (val: unknown, row: Record<string, unknown>) => string;
}

interface EntityCrudPanelProps {
  entity: string;
  title: string;
  description: string;
  addLabel: string;
  columns: ColumnSpec[];
  fields: FieldSpec[];
  emptyTitle?: string;
  emptyDescription?: string;
  canDelete?: boolean;
}

export function EntityCrudPanel({
  entity,
  title,
  description,
  addLabel,
  columns,
  fields,
  emptyTitle,
  emptyDescription,
  canDelete = true,
}: EntityCrudPanelProps) {
  const { user, toast } = usePortal();
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ data: Record<string, unknown>[] }>(`/api/modules/${entity}`);
      setRows(res.data || []);
    } catch (err) {
      toast(err instanceof Error ? err.message : `Unable to load ${title.toLowerCase()}.`, 'error');
    } finally {
      setLoading(false);
    }
  }, [user, entity, title, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      initial[f.key] = f.defaultValue ?? (f.type === 'boolean' ? false : '');
    }
    setEditingId(null);
    setFormValues(initial);
    setModalOpen(true);
  };

  const openEdit = (row: Record<string, unknown>) => {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      initial[f.key] = row[f.key] ?? (f.type === 'boolean' ? false : '');
    }
    setEditingId(String(row.id));
    setFormValues(initial);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Connect Supabase and sign in before saving records.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/modules/${entity}/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(formValues),
        });
        toast(`${title} record updated.`, 'success');
      } else {
        await apiRequest(`/api/modules/${entity}`, {
          method: 'POST',
          body: JSON.stringify(formValues),
        });
        toast(`${title} record created.`, 'success');
      }
      setModalOpen(false);
      void load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save record.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/modules/${entity}/${String(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      toast('Record removed.', 'success');
      setDeleteTarget(null);
      void load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not delete record.', 'error');
    }
  };

  const filtered = search.trim()
    ? rows.filter((r) =>
        Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(search.toLowerCase()))
      )
    : rows;

  const handleExport = () => {
    if (filtered.length === 0) {
      toast('No records to export.', 'info');
      return;
    }
    exportToCsv(
      `${entity}_export.csv`,
      filtered.map((r) => {
        const out: Record<string, unknown> = {};
        for (const c of columns) {
          out[c.label] = c.format ? c.format(r[c.key], r) : r[c.key] ?? '';
        }
        return out;
      })
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#10182B] dark:text-white">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-[#3867FF] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {addLabel}
          </button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Filter ${title.toLowerCase()}...`}
          className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3867FF]/30"
        />
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading {title.toLowerCase()}...</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={emptyTitle || `No ${title.toLowerCase()} recorded yet`}
            description={
              emptyDescription ||
              (user
                ? `Use "${addLabel}" to add the first record to Supabase.`
                : 'Connect your Supabase project and sign in to manage live records for this module.')
            }
            action={
              <button
                type="button"
                onClick={openCreate}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#3867FF] text-white hover:bg-[#2952D6]"
              >
                {addLabel}
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-slate-800/80 border-b border-[#E4E8F2] dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} className="px-4 py-3 font-medium whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                {filtered.map((row) => (
                  <tr
                    key={String(row.id)}
                    className="hover:bg-[#F5F7FC]/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={`px-4 py-3 text-slate-700 dark:text-slate-200 ${
                          c.mono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {c.format ? c.format(row[c.key], row) : String(row[c.key] ?? '—')}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          aria-label="Edit record"
                          className="p-1.5 rounded text-slate-500 hover:text-[#3867FF] hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {canDelete && (user?.role === 'super_admin' || user?.role === 'college_admin') && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            aria-label="Delete record"
                            className="p-1.5 rounded text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit ${title}` : addLabel}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E8F2] dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form={`entity-form-${entity}`}
              disabled={saving}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Record'}
            </button>
          </>
        }
      >
        <form id={`entity-form-${entity}`} onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {fields.map((f) => (
            <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              {f.type === 'boolean' ? (
                <label className="flex items-center gap-2 pt-5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(formValues[f.key])}
                    onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.checked })}
                    className="rounded border-slate-300 text-[#3867FF]"
                  />
                  <span>{f.label}</span>
                </label>
              ) : (
                <>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {f.label} {f.required ? '*' : ''}
                  </label>
                  {f.type === 'textarea' ? (
                    <textarea
                      required={f.required}
                      rows={3}
                      value={String(formValues[f.key] ?? '')}
                      placeholder={f.placeholder}
                      onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  ) : f.type === 'select' ? (
                    <select
                      required={f.required}
                      value={String(formValues[f.key] ?? '')}
                      onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
                    >
                      <option value="">Select {f.label.toLowerCase()}</option>
                      {(f.options || []).map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={f.type || 'text'}
                      required={f.required}
                      value={String(formValues[f.key] ?? '')}
                      placeholder={f.placeholder}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          [f.key]:
                            f.type === 'number' && e.target.value !== ''
                              ? Number(e.target.value)
                              : e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  )}
                </>
              )}
            </div>
          ))}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Delete Record"
        description="This removes the selected record from Supabase and logs the action in audit_logs."
        confirmLabel="Delete"
      />
    </div>
  );
}
