import { EntityCrudPanel } from '../components/EntityCrudPanel';

export function StaffPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Staff Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage faculty and administrative staff assignments, roles, and account statuses. Authentication credentials are never exposed.
        </p>
      </div>

      <EntityCrudPanel
        entity="staff"
        title="Staff Directory"
        description="Assign staff roles linked to Supabase Auth profiles and module permissions."
        addLabel="Add Staff Member"
        columns={[
          { key: 'staff_code', label: 'Staff ID', mono: true },
          { key: 'full_name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'designation', label: 'Designation' },
          { key: 'role', label: 'Role', mono: true },
          { key: 'status', label: 'Status' },
        ]}
        fields={[
          { key: 'staff_code', label: 'Staff ID', required: true, placeholder: 'STF-101' },
          { key: 'full_name', label: 'Full Name', required: true },
          { key: 'email', label: 'Email', type: 'email', required: true },
          { key: 'phone', label: 'Phone' },
          { key: 'department_id', label: 'Department ID (UUID)' },
          { key: 'designation', label: 'Designation', required: true },
          {
            key: 'role',
            label: 'Portal Role',
            type: 'select',
            required: true,
            defaultValue: 'department_staff',
            options: [
              { label: 'Super Administrator', value: 'super_admin' },
              { label: 'College Administrator', value: 'college_admin' },
              { label: 'Department Administrator', value: 'department_admin' },
              { label: 'Department Staff', value: 'department_staff' },
              { label: 'Academic Staff', value: 'academic_staff' },
              { label: 'Sports Staff', value: 'sports_staff' },
              { label: 'Transport Staff', value: 'transport_staff' },
              { label: 'Hostel Warden', value: 'hostel_warden' },
              { label: 'Placement Staff', value: 'placement_staff' },
            ],
          },
          {
            key: 'status',
            label: 'Account Status',
            type: 'select',
            defaultValue: 'Active',
            options: ['Active', 'On Leave', 'Inactive'].map((v) => ({ label: v, value: v })),
          },
          { key: 'joined_date', label: 'Joined Date', type: 'date' },
        ]}
      />
    </div>
  );
}
