import { EntityCrudPanel } from '../components/EntityCrudPanel';

export function AttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Attendance Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Daily and subject-wise attendance records. Previous status values are automatically preserved on every edit.
        </p>
      </div>

      <EntityCrudPanel
        entity="attendance"
        title="Attendance Log"
        description="Track Present, Absent, On Leave, and Approved Absence entries with audit history."
        addLabel="Record Attendance"
        columns={[
          { key: 'attendance_date', label: 'Date', mono: true },
          { key: 'student_id', label: 'Student ID', mono: true, format: (v) => String(v || '').slice(0, 8) },
          { key: 'subject_id', label: 'Subject ID', mono: true, format: (v) => (v ? String(v).slice(0, 8) : 'Daily') },
          { key: 'status', label: 'Status' },
          { key: 'previous_status', label: 'Previous', format: (v) => (v ? String(v) : '—') },
          { key: 'remarks', label: 'Remarks' },
        ]}
        fields={[
          { key: 'student_id', label: 'Student ID (UUID)', required: true },
          { key: 'department_id', label: 'Department ID (UUID)', required: true },
          { key: 'subject_id', label: 'Subject ID (optional UUID)' },
          { key: 'attendance_date', label: 'Attendance Date', type: 'date', required: true },
          {
            key: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            defaultValue: 'Present',
            options: ['Present', 'Absent', 'On Leave', 'Approved Absence'].map((v) => ({
              label: v,
              value: v,
            })),
          },
          { key: 'remarks', label: 'Remarks', type: 'textarea' },
        ]}
      />
    </div>
  );
}
