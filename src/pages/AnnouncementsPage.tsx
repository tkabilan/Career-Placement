import { EntityCrudPanel } from '../components/EntityCrudPanel';

export function AnnouncementsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Announcements
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Draft, schedule, publish, and target notices across all students, departments, years, sections, or staff roles.
        </p>
      </div>

      <EntityCrudPanel
        entity="announcements"
        title="Announcement Centre"
        description="Published notices synchronize with the CAMPUS CONNECT student portal."
        addLabel="Create Announcement"
        columns={[
          { key: 'title', label: 'Title' },
          { key: 'target_scope', label: 'Audience' },
          { key: 'priority', label: 'Priority' },
          { key: 'status', label: 'Status' },
          {
            key: 'created_at',
            label: 'Created',
            mono: true,
            format: (v) => (v ? new Date(String(v)).toLocaleDateString() : '—'),
          },
        ]}
        fields={[
          { key: 'title', label: 'Announcement Title', required: true },
          {
            key: 'target_scope',
            label: 'Target Audience',
            type: 'select',
            defaultValue: 'all',
            options: [
              { label: 'All Students', value: 'all' },
              { label: 'Specific Department', value: 'department' },
              { label: 'Specific Year', value: 'year' },
              { label: 'Specific Section', value: 'section' },
              { label: 'Selected Staff Roles', value: 'staff_roles' },
            ],
          },
          { key: 'target_department_id', label: 'Department ID (optional UUID)' },
          { key: 'target_year', label: 'Target Year (optional)', type: 'number' },
          { key: 'target_section', label: 'Target Section (optional)' },
          {
            key: 'priority',
            label: 'Priority',
            type: 'select',
            defaultValue: 'Normal',
            options: ['Low', 'Normal', 'High', 'Urgent'].map((v) => ({ label: v, value: v })),
          },
          {
            key: 'status',
            label: 'Status',
            type: 'select',
            defaultValue: 'Draft',
            options: ['Draft', 'Scheduled', 'Published', 'Archived'].map((v) => ({ label: v, value: v })),
          },
          { key: 'body', label: 'Announcement Body', type: 'textarea', required: true },
        ]}
      />
    </div>
  );
}
