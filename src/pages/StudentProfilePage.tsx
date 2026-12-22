import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { usePortal } from '../context/PortalContext';
import { EmptyState } from '../components/EmptyState';
import type { Student } from '../lib/types';

const TABS = [
  'Overview',
  'Personal Details',
  'Academic Records',
  'Attendance',
  'Examination Results',
  'Sports',
  'Skills',
  'Transportation',
  'Hostel',
  'Career',
  'Documents',
  'Activity History',
] as const;

type TabName = (typeof TABS)[number];

interface StudentProfileResponse {
  student: Student;
  attendance: Record<string, unknown>[];
  marks: Record<string, unknown>[];
  sports: Record<string, unknown>[];
  skills: Record<string, unknown>[];
  transport: Record<string, unknown>[];
  hostel: Record<string, unknown>[];
  placements: Record<string, unknown>[];
  documents: Record<string, unknown>[];
  history: Record<string, unknown>[];
}

export function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = usePortal();
  const [activeTab, setActiveTab] = useState<TabName>('Overview');
  const [payload, setPayload] = useState<StudentProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    setError(null);
    apiRequest<StudentProfileResponse>(`/api/students/${id}`)
      .then((res) => setPayload(res))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load profile.'))
      .finally(() => setLoading(false));
  }, [id, user]);

  if (!user) {
    return (
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 p-8">
        <EmptyState
          title="Connect Supabase to view student profile"
          description="Detailed 12-tab student profiles read live relational records from your shared Supabase project."
          action={
            <Link to="/students" className="text-xs font-medium text-[#3867FF] hover:underline">
              Back to Student Management
            </Link>
          }
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 text-xs text-slate-500">
        Loading student profile...
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
        <p className="text-sm text-red-600 mb-3">{error || 'Student record not found.'}</p>
        <Link to="/students" className="text-xs font-medium text-[#3867FF] hover:underline">
          Return to Student Management
        </Link>
      </div>
    );
  }

  const s = payload.student;
  const presentCount = payload.attendance.filter(
    (a) => a.status === 'Present' || a.status === 'Approved Absence'
  ).length;
  const attendancePct =
    payload.attendance.length > 0
      ? `${Math.round((presentCount / payload.attendance.length) * 1000) / 10}%`
      : '—';

  return (
    <div className="space-y-5">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#3867FF]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Student Management
      </Link>

      {/* Header */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {s.photo_url ? (
            <img
              src={s.photo_url}
              alt={s.full_name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover border border-[#E4E8F2] dark:border-slate-700"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-[#10182B] text-white font-display text-xl font-semibold flex items-center justify-center shrink-0">
              {s.full_name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-display text-xl font-semibold text-[#10182B] dark:text-white">
              {s.full_name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              {s.register_number} · {s.departments?.name || s.department_id} · Year {s.current_year} · Section {s.section}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              {s.college_email} {s.phone ? `· ${s.phone}` : ''} · {s.status}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-right shrink-0">
          <div>
            <p className="text-[11px] text-slate-500">Attendance</p>
            <p className="font-mono text-sm font-semibold tabular-nums">{attendancePct}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Exams</p>
            <p className="font-mono text-sm font-semibold tabular-nums">{payload.marks.length}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Documents</p>
            <p className="font-mono text-sm font-semibold tabular-nums">{payload.documents.length}</p>
          </div>
        </div>
      </div>

      {/* 12 Tabs */}
      <div className="border-b border-[#E4E8F2] dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max pb-px">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[#3867FF] text-[#3867FF]'
                  : 'border-transparent text-slate-500 hover:text-[#10182B] dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 text-xs">
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoList
              title="Academic Snapshot"
              rows={[
                ['Department', s.departments?.name || '—'],
                ['Course', s.courses?.name || '—'],
                ['Admission Year', String(s.admission_year)],
                ['Current Semester', `Semester ${s.semester}`],
                ['Batch', s.batch || '—'],
                ['Status', s.status],
              ]}
            />
            <InfoList
              title="Campus Enrollments"
              rows={[
                ['Transportation', s.transport_enrolled ? 'Enrolled' : 'Not enrolled'],
                ['Hostel', s.hostel_enrolled ? 'Enrolled' : 'Not enrolled'],
                ['Sports', s.sports_enrolled ? 'Enrolled' : 'Not enrolled'],
                ['Skill Development', s.skills_enrolled ? 'Enrolled' : 'Not enrolled'],
                ['Placement Records', String(payload.placements.length)],
              ]}
            />
          </div>
        )}

        {activeTab === 'Personal Details' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoList
              title="Identity & Contact"
              rows={[
                ['Full Name', s.full_name],
                ['Date of Birth', s.date_of_birth || '—'],
                ['Gender', s.gender || '—'],
                ['Blood Group', s.blood_group || '—'],
                ['College Email', s.college_email],
                ['Personal Email', s.personal_email || '—'],
                ['Phone', s.phone || '—'],
                ['Address', [s.address, s.city, s.state, s.postal_code].filter(Boolean).join(', ') || '—'],
              ]}
            />
            <InfoList
              title="Parent / Guardian"
              rows={[
                ['Name', s.guardian_name || '—'],
                ['Relationship', s.guardian_relationship || '—'],
                ['Phone', s.guardian_phone || '—'],
                ['Email', s.guardian_email || '—'],
                ['Address', s.guardian_address || '—'],
              ]}
            />
          </div>
        )}

        {activeTab === 'Academic Records' && (
          <SimpleRecordsList rows={[{ department: s.departments?.name, course: s.courses?.name, year: s.current_year, semester: s.semester, section: s.section, batch: s.batch }]} />
        )}
        {activeTab === 'Attendance' && <SimpleRecordsList rows={payload.attendance} emptyText="No attendance records logged for this student." />}
        {activeTab === 'Examination Results' && <SimpleRecordsList rows={payload.marks} emptyText="No examination marks entered yet." />}
        {activeTab === 'Sports' && <SimpleRecordsList rows={payload.sports} emptyText="No sports registrations found." />}
        {activeTab === 'Skills' && <SimpleRecordsList rows={payload.skills} emptyText="No skill development records found." />}
        {activeTab === 'Transportation' && <SimpleRecordsList rows={payload.transport} emptyText="No transport registration linked." />}
        {activeTab === 'Hostel' && <SimpleRecordsList rows={payload.hostel} emptyText="No hostel allocation linked." />}
        {activeTab === 'Career' && <SimpleRecordsList rows={payload.placements} emptyText="No career or placement records found." />}
        {activeTab === 'Documents' && <SimpleRecordsList rows={payload.documents} emptyText="No documents uploaded to Supabase Storage yet." />}
        {activeTab === 'Activity History' && <SimpleRecordsList rows={payload.history} emptyText="No audit log history recorded for this student yet." />}
      </div>
    </div>
  );
}

function InfoList({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div>
      <h3 className="font-semibold text-[#10182B] dark:text-white mb-3 pb-1.5 border-b border-[#E4E8F2] dark:border-slate-800">
        {title}
      </h3>
      <dl className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
        {rows.map(([label, val]) => (
          <div key={label} className="py-2 flex items-center justify-between gap-4">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-[#10182B] dark:text-slate-100 font-medium text-right">{val}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function SimpleRecordsList({
  rows,
  emptyText = 'No records available.',
}: {
  rows: Record<string, unknown>[];
  emptyText?: string;
}) {
  if (!rows || rows.length === 0) {
    return <p className="text-slate-500 py-6 text-center">{emptyText}</p>;
  }
  const keys = Object.keys(rows[0]).filter((k) => k !== 'id' && typeof rows[0][k] !== 'object').slice(0, 6);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead className="bg-[#F5F7FC] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <tr>
            {keys.map((k) => (
              <th key={k} className="px-3 py-2 font-medium capitalize">
                {k.replace(/_/g, ' ')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
          {rows.map((r, i) => (
            <tr key={i}>
              {keys.map((k) => (
                <td key={k} className="px-3 py-2 font-mono text-[11px]">
                  {String(r[k] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
