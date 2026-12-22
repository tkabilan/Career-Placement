import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Upload,
  Download,
  Search,
  Eye,
  Edit3,
  Archive,
  Trash2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { apiRequest } from '../lib/api';
import { exportToCsv, exportToExcel, exportToPdf } from '../lib/exports';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { BulkImportModal } from '../components/BulkImportModal';
import type { Student, Department, Course } from '../lib/types';

const EMPTY_FORM = {
  full_name: '',
  register_number: '',
  date_of_birth: '',
  gender: 'Prefer Not to Say',
  blood_group: '',
  photo_url: '',
  department_id: '',
  course_id: '',
  admission_year: new Date().getFullYear(),
  current_year: 1,
  semester: 1,
  section: 'A',
  batch: '',
  admission_date: '',
  status: 'Active',
  college_email: '',
  personal_email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postal_code: '',
  guardian_name: '',
  guardian_relationship: '',
  guardian_phone: '',
  guardian_email: '',
  guardian_address: '',
  transport_enrolled: false,
  hostel_enrolled: false,
  sports_enrolled: false,
  skills_enrolled: false,
};

export function StudentsPage() {
  const { user, toast } = usePortal();
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<{ student: Student; mode: 'archive' | 'delete' } | null>(null);

  const loadMeta = useCallback(async () => {
    if (!user) return;
    try {
      const [dRes, cRes] = await Promise.all([
        apiRequest<{ data: Department[] }>('/api/modules/departments'),
        apiRequest<{ data: Course[] }>('/api/modules/courses'),
      ]);
      setDepartments(dRes.data || []);
      setCourses(cRes.data || []);
    } catch {
      // ignore
    }
  }, [user]);

  const loadStudents = useCallback(async () => {
    if (!user) {
      setStudents([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        sortBy,
        sortDir,
      });
      if (search.trim()) params.set('search', search.trim());
      if (deptFilter) params.set('department_id', deptFilter);
      if (yearFilter) params.set('year', yearFilter);
      if (sectionFilter) params.set('section', sectionFilter);
      if (statusFilter) params.set('status', statusFilter);

      const res = await apiRequest<{ data: Student[]; total: number }>(`/api/students?${params}`);
      setStudents(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to fetch students.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, page, sortBy, sortDir, search, deptFilter, yearFilter, sectionFilter, statusFilter, toast]);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadStudents(), 180);
    return () => window.clearTimeout(t);
  }, [loadStudents]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, department_id: departments[0]?.id || '' });
    setFormOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditingId(s.id);
    setForm({
      full_name: s.full_name || '',
      register_number: s.register_number || '',
      date_of_birth: s.date_of_birth || '',
      gender: s.gender || 'Prefer Not to Say',
      blood_group: s.blood_group || '',
      photo_url: s.photo_url || '',
      department_id: s.department_id || '',
      course_id: s.course_id || '',
      admission_year: s.admission_year || new Date().getFullYear(),
      current_year: s.current_year || 1,
      semester: s.semester || 1,
      section: s.section || 'A',
      batch: s.batch || '',
      admission_date: s.admission_date || '',
      status: s.status || 'Active',
      college_email: s.college_email || '',
      personal_email: s.personal_email || '',
      phone: s.phone || '',
      address: s.address || '',
      city: s.city || '',
      state: s.state || '',
      postal_code: s.postal_code || '',
      guardian_name: s.guardian_name || '',
      guardian_relationship: s.guardian_relationship || '',
      guardian_phone: s.guardian_phone || '',
      guardian_email: s.guardian_email || '',
      guardian_address: s.guardian_address || '',
      transport_enrolled: Boolean(s.transport_enrolled),
      hostel_enrolled: Boolean(s.hostel_enrolled),
      sports_enrolled: Boolean(s.sports_enrolled),
      skills_enrolled: Boolean(s.skills_enrolled),
    });
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Connect Supabase and sign in before saving student records.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        blood_group: form.blood_group || null,
        course_id: form.course_id || null,
        photo_url: form.photo_url || null,
        personal_email: form.personal_email || null,
        guardian_email: form.guardian_email || null,
      };
      if (editingId) {
        await apiRequest(`/api/students/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        toast('Student profile updated.', 'success');
      } else {
        await apiRequest('/api/students', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast('Student added to central registry.', 'success');
      }
      setFormOpen(false);
      void loadStudents();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save student.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmTarget) return;
    try {
      if (confirmTarget.mode === 'archive') {
        await apiRequest(`/api/students/${confirmTarget.student.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'Archived' }),
        });
        toast(`${confirmTarget.student.full_name} archived.`, 'success');
      } else {
        await apiRequest(`/api/students/${confirmTarget.student.id}`, {
          method: 'DELETE',
        });
        toast(`${confirmTarget.student.full_name} permanently deleted.`, 'success');
      }
      setConfirmTarget(null);
      void loadStudents();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  };

  const toggleSort = (col: string) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const exportRows = (format: 'csv' | 'xlsx' | 'pdf') => {
    const source = selected.size > 0 ? students.filter((s) => selected.has(s.id)) : students;
    if (source.length === 0) {
      toast('No authorized student records available to export.', 'info');
      return;
    }
    const mapped = source.map((s) => ({
      'Register Number': s.register_number,
      Name: s.full_name,
      Department: s.departments?.code || s.department_id,
      Year: s.current_year,
      Section: s.section,
      Email: s.college_email,
      Phone: s.phone || '',
      Status: s.status,
    }));
    if (format === 'csv') exportToCsv('students_export.csv', mapped);
    else if (format === 'xlsx') exportToExcel('students_export.xlsx', 'Students', mapped);
    else {
      exportToPdf(
        'Student Registry Report',
        `${source.length} authorized records`,
        ['Register No.', 'Name', 'Dept', 'Year', 'Section', 'Email', 'Status'],
        source.map((s) => [
          s.register_number,
          s.full_name,
          s.departments?.code || '—',
          s.current_year,
          s.section,
          s.college_email,
          s.status,
        ])
      );
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const allSelected = students.length > 0 && students.every((s) => selected.has(s.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
            Student Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Central student registry shared across EduSmart, SportSphere, SkillForge, TransitSmart, HostelConnect, and CareerPath.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-[#10182B] dark:text-slate-100 hover:border-[#3867FF] transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Bulk Import
          </button>
          <button
            type="button"
            onClick={() => exportRows('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-[#10182B] dark:text-slate-100 hover:border-[#3867FF] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => exportRows('pdf')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-[#10182B] dark:text-slate-100 hover:border-[#3867FF] transition-colors whitespace-nowrap"
          >
            PDF
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Student
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, register no., email, phone..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-[#F5F7FC] dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3867FF]/30"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.code} — {d.name}
            </option>
          ))}
        </select>
        <select
          value={yearFilter}
          onChange={(e) => {
            setYearFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="">All Years</option>
          {[1, 2, 3, 4, 5].map((y) => (
            <option key={y} value={y}>
              Year {y}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={sectionFilter}
          onChange={(e) => {
            setSectionFilter(e.target.value);
            setPage(1);
          }}
          placeholder="Section (e.g. A)"
          className="px-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="">All Statuses</option>
          {['Active', 'Inactive', 'Graduated', 'Suspended', 'Archived'].map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 overflow-hidden">
        {students.length === 0 && !loading ? (
          <EmptyState
            title={user ? 'No student records found' : 'Student registry awaiting Supabase connection'}
            description={
              user
                ? 'Add your first student manually or use Bulk Import to upload a CSV or Excel spreadsheet.'
                : 'You can open Bulk Import to download templates or test column mapping right now. Live records load once Supabase is connected.'
            }
            action={
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#E4E8F2] dark:border-slate-700 hover:border-[#3867FF]"
                >
                  Open Bulk Import
                </button>
                <button
                  type="button"
                  onClick={openCreate}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#3867FF] text-white hover:bg-[#2952D6]"
                >
                  Add Student
                </button>
              </div>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F5F7FC] dark:bg-slate-800/80 border-b border-[#E4E8F2] dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={(e) => {
                          if (e.target.checked) setSelected(new Set(students.map((s) => s.id)));
                          else setSelected(new Set());
                        }}
                        aria-label="Select all students on page"
                      />
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort('full_name')}
                        className="inline-flex items-center gap-1 hover:text-[#10182B] dark:hover:text-white"
                      >
                        Student <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort('register_number')}
                        className="inline-flex items-center gap-1 hover:text-[#10182B] dark:hover:text-white"
                      >
                        Register No. <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">Department</th>
                    <th className="px-4 py-3 font-medium">Year / Sec</th>
                    <th className="px-4 py-3 font-medium">Contact</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={8} className="px-4 py-3.5">
                          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-full" />
                        </td>
                      </tr>
                    ))
                  ) : (
                    students.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F5F7FC]/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected.has(s.id)}
                            onChange={(e) => {
                              const next = new Set(selected);
                              if (e.target.checked) next.add(s.id);
                              else next.delete(s.id);
                              setSelected(next);
                            }}
                            aria-label={`Select ${s.full_name}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {s.photo_url ? (
                              <img
                                src={s.photo_url}
                                alt={s.full_name}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-lg object-cover border border-[#E4E8F2] dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-[#10182B]/10 dark:bg-slate-700 text-[#10182B] dark:text-slate-100 text-[11px] font-semibold flex items-center justify-center shrink-0">
                                {s.full_name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <Link
                              to={`/students/${s.id}`}
                              className="font-medium text-[#10182B] dark:text-slate-100 hover:text-[#3867FF]"
                            >
                              {s.full_name}
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {s.register_number}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {s.departments?.code || '—'}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          Y{s.current_year} · {s.section}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          <div>{s.college_email}</div>
                          {s.phone && <div className="text-[11px] text-slate-400 font-mono">{s.phone}</div>}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200 font-medium">
                          {s.status}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/students/${s.id}`}
                              aria-label="View profile"
                              className="p-1.5 rounded-md text-slate-500 hover:text-[#3867FF] hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEdit(s)}
                              aria-label="Edit student"
                              className="p-1.5 rounded-md text-slate-500 hover:text-[#3867FF] hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmTarget({ student: s, mode: 'archive' })}
                              aria-label="Archive student"
                              className="p-1.5 rounded-md text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                            {user?.role === 'super_admin' && (
                              <button
                                type="button"
                                onClick={() => setConfirmTarget({ student: s, mode: 'delete' })}
                                aria-label="Delete student"
                                className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-[#E4E8F2] dark:border-slate-800 text-xs text-slate-500">
              <span>
                Showing {students.length} of <span className="font-mono tabular-nums">{total}</span> records
                {selected.size > 0 && ` · ${selected.size} selected`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-1.5 rounded border border-[#E4E8F2] dark:border-slate-700 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono tabular-nums">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-1.5 rounded border border-[#E4E8F2] dark:border-slate-700 disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Student Modal (Sections A–E) */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Student Record' : 'Add Student'}
        subtitle="Sections A–E: Personal, Academic, Contact, Parent/Guardian, and Service Enrollments"
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E8F2] dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="student-form"
              disabled={saving}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Student'}
            </button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSave} className="space-y-6 text-xs">
          {/* A. Personal Information */}
          <div>
            <h3 className="text-xs font-semibold text-[#10182B] dark:text-white mb-3 pb-1.5 border-b border-[#E4E8F2] dark:border-slate-800">
              A. Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Field label="Full Name *" required value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
              <Field label="Register Number *" required value={form.register_number} onChange={(v) => setForm({ ...form, register_number: v })} />
              <Field label="Date of Birth" type="date" value={form.date_of_birth} onChange={(v) => setForm({ ...form, date_of_birth: v })} />
              <SelectField
                label="Gender"
                value={form.gender}
                onChange={(v) => setForm({ ...form, gender: v })}
                options={['Male', 'Female', 'Non-Binary', 'Prefer Not to Say']}
              />
              <SelectField
                label="Blood Group (optional)"
                value={form.blood_group}
                onChange={(v) => setForm({ ...form, blood_group: v })}
                options={['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']}
              />
              <Field label="Profile Photo URL" type="url" value={form.photo_url} onChange={(v) => setForm({ ...form, photo_url: v })} placeholder="https://..." />
            </div>
          </div>

          {/* B. Academic Information */}
          <div>
            <h3 className="text-xs font-semibold text-[#10182B] dark:text-white mb-3 pb-1.5 border-b border-[#E4E8F2] dark:border-slate-800">
              B. Academic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Department *</label>
                <select
                  required
                  value={form.department_id}
                  onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">Course</label>
                <select
                  value={form.course_id}
                  onChange={(e) => setForm({ ...form, course_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                  ))}
                </select>
              </div>
              <Field label="Admission Year *" type="number" required value={String(form.admission_year)} onChange={(v) => setForm({ ...form, admission_year: Number(v) })} />
              <Field label="Current Year *" type="number" required value={String(form.current_year)} onChange={(v) => setForm({ ...form, current_year: Number(v) })} />
              <Field label="Semester *" type="number" required value={String(form.semester)} onChange={(v) => setForm({ ...form, semester: Number(v) })} />
              <Field label="Section *" required value={form.section} onChange={(v) => setForm({ ...form, section: v })} />
              <Field label="Batch" value={form.batch} onChange={(v) => setForm({ ...form, batch: v })} placeholder="2026-2030" />
              <Field label="Admission Date" type="date" value={form.admission_date} onChange={(v) => setForm({ ...form, admission_date: v })} />
              <SelectField
                label="Student Status"
                value={form.status}
                onChange={(v) => setForm({ ...form, status: v })}
                options={['Active', 'Inactive', 'Graduated', 'Suspended', 'Archived']}
              />
            </div>
          </div>

          {/* C. Contact Information */}
          <div>
            <h3 className="text-xs font-semibold text-[#10182B] dark:text-white mb-3 pb-1.5 border-b border-[#E4E8F2] dark:border-slate-800">
              C. Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Field label="College Email *" type="email" required value={form.college_email} onChange={(v) => setForm({ ...form, college_email: v })} />
              <Field label="Personal Email" type="email" value={form.personal_email} onChange={(v) => setForm({ ...form, personal_email: v })} />
              <Field label="Phone Number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
              <Field label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
              <Field label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
              <Field label="Postal Code" value={form.postal_code} onChange={(v) => setForm({ ...form, postal_code: v })} />
            </div>
          </div>

          {/* D. Parent / Guardian */}
          <div>
            <h3 className="text-xs font-semibold text-[#10182B] dark:text-white mb-3 pb-1.5 border-b border-[#E4E8F2] dark:border-slate-800">
              D. Parent / Guardian Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Field label="Guardian Name" value={form.guardian_name} onChange={(v) => setForm({ ...form, guardian_name: v })} />
              <Field label="Relationship" value={form.guardian_relationship} onChange={(v) => setForm({ ...form, guardian_relationship: v })} />
              <Field label="Contact Number" value={form.guardian_phone} onChange={(v) => setForm({ ...form, guardian_phone: v })} />
              <Field label="Email" type="email" value={form.guardian_email} onChange={(v) => setForm({ ...form, guardian_email: v })} />
              <div className="sm:col-span-2">
                <Field label="Address" value={form.guardian_address} onChange={(v) => setForm({ ...form, guardian_address: v })} />
              </div>
            </div>
          </div>

          {/* E. Additional Information */}
          <div>
            <h3 className="text-xs font-semibold text-[#10182B] dark:text-white mb-3 pb-1.5 border-b border-[#E4E8F2] dark:border-slate-800">
              E. Additional Module Enrollments
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: 'transport_enrolled', label: 'Transportation' },
                { key: 'hostel_enrolled', label: 'Hostel' },
                { key: 'sports_enrolled', label: 'Sports' },
                { key: 'skills_enrolled', label: 'Skill Development' },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form[item.key as keyof typeof form] as boolean}
                    onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                    className="rounded border-slate-300 text-[#3867FF]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <BulkImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onSuccess={() => void loadStudents()}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => void handleConfirmAction()}
        title={confirmTarget?.mode === 'delete' ? 'Permanently Delete Student' : 'Archive Student Record'}
        description={
          confirmTarget?.mode === 'delete'
            ? `Permanently deleting ${confirmTarget.student.full_name} removes linked records across modules. This action cannot be undone.`
            : `Archiving ${confirmTarget?.student.full_name} marks the record inactive while preserving academic, attendance, and audit history.`
        }
        confirmLabel={confirmTarget?.mode === 'delete' ? 'Delete Permanently' : 'Archive Student'}
      />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3867FF]/30"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-800"
      >
        {options.map((o) => (
          <option key={o || 'none'} value={o}>
            {o || '—'}
          </option>
        ))}
      </select>
    </div>
  );
}
