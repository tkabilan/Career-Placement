import { useState } from 'react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';

const TABS = ['Companies', 'Internships', 'Placement Records'] as const;

export function PlacementPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Companies');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Career &amp; Placement
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Coordinate recruiting partners, student internships, interview drives, and placement offers synchronized with CareerPath.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
              tab === t ? 'bg-[#10182B] text-white dark:bg-[#3867FF]' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Companies' && (
        <EntityCrudPanel
          entity="companies"
          title="Recruiting Companies"
          description="Directory of campus hiring partners and placement coordinators."
          addLabel="Add Company"
          columns={[
            { key: 'name', label: 'Company' },
            { key: 'industry', label: 'Industry' },
            { key: 'package_range', label: 'Package Range', mono: true },
            { key: 'contact_person', label: 'Contact' },
            { key: 'contact_email', label: 'Email' },
          ]}
          fields={[
            { key: 'name', label: 'Company Name', required: true },
            { key: 'industry', label: 'Industry' },
            { key: 'website', label: 'Website URL' },
            { key: 'package_range', label: 'Package Range', placeholder: '6 - 12 LPA' },
            { key: 'contact_person', label: 'Contact Person' },
            { key: 'contact_email', label: 'Contact Email', type: 'email' },
            { key: 'contact_phone', label: 'Contact Phone' },
          ]}
        />
      )}

      {tab === 'Internships' && (
        <EntityCrudPanel
          entity="internships"
          title="Student Internships"
          description="Track industry internships, stipends, and completion status."
          addLabel="Add Internship"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'company_name', label: 'Company' },
            { key: 'role_title', label: 'Role' },
            { key: 'start_date', label: 'Start', mono: true },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'company_name', label: 'Company Name', required: true },
            { key: 'role_title', label: 'Role Title', required: true },
            { key: 'start_date', label: 'Start Date', type: 'date', required: true },
            { key: 'end_date', label: 'End Date', type: 'date' },
            { key: 'stipend', label: 'Monthly Stipend', type: 'number' },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Ongoing',
              options: ['Applied', 'Ongoing', 'Completed', 'Cancelled'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Placement Records' && (
        <EntityCrudPanel
          entity="placement_records"
          title="Placement Drives & Offers"
          description="Manage candidate shortlists, interviews, packages, and offer acceptances."
          addLabel="Add Placement Record"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'job_role', label: 'Job Role' },
            { key: 'package_lpa', label: 'Package (LPA)', mono: true },
            { key: 'interview_date', label: 'Interview', mono: true },
            { key: 'offer_status', label: 'Offer Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'company_id', label: 'Company ID (UUID)', required: true },
            { key: 'job_role', label: 'Job Role', required: true },
            { key: 'package_lpa', label: 'Package (LPA)', type: 'number' },
            { key: 'interview_date', label: 'Interview Date', type: 'date' },
            { key: 'academic_year', label: 'Academic Year', placeholder: '2026-2027' },
            {
              key: 'offer_status',
              label: 'Offer Status',
              type: 'select',
              defaultValue: 'Registered',
              options: ['Registered', 'Shortlisted', 'Interviewed', 'Offered', 'Accepted', 'Declined', 'Rejected'].map(
                (v) => ({ label: v, value: v })
              ),
            },
            { key: 'resume_url', label: 'Resume URL' },
          ]}
        />
      )}
    </div>
  );
}
