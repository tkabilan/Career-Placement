import { EntityCrudPanel } from '../components/EntityCrudPanel';

export function DepartmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Departments
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure college departments, heads of department, semester structures, and archival state.
        </p>
      </div>

      <EntityCrudPanel
        entity="departments"
        title="Academic Departments"
        description="Every department links courses, subjects, staff assignments, and student cohorts."
        addLabel="Add Department"
        columns={[
          { key: 'code', label: 'Code', mono: true },
          { key: 'name', label: 'Department Name' },
          { key: 'hod_name', label: 'Head of Department' },
          { key: 'hod_email', label: 'HOD Email' },
          { key: 'total_semesters', label: 'Semesters', mono: true },
          { key: 'is_archived', label: 'Status', format: (v) => (v ? 'Archived' : 'Active') },
        ]}
        fields={[
          { key: 'code', label: 'Department Code', required: true, placeholder: 'CSE' },
          { key: 'name', label: 'Department Name', required: true, placeholder: 'Computer Science & Engineering' },
          { key: 'hod_name', label: 'Head of Department' },
          { key: 'hod_email', label: 'HOD Email', type: 'email' },
          { key: 'established_year', label: 'Established Year', type: 'number', placeholder: '2004' },
          { key: 'total_semesters', label: 'Total Semesters', type: 'number', defaultValue: 8, required: true },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'is_archived', label: 'Archived', type: 'boolean', defaultValue: false },
        ]}
      />
    </div>
  );
}
