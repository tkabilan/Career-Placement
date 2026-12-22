import { useState } from 'react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';

const TABS = ['Skill Tracks', 'Courses & Workshops', 'Student Progress'] as const;

export function SkillsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Skill Tracks');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Skill Development
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage technical, programming, design, and communication tracks plus student certifications shared with SkillForge.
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

      {tab === 'Skill Tracks' && (
        <EntityCrudPanel
          entity="skills"
          title="Skill Categories"
          description="Catalog core competencies across technical and professional development."
          addLabel="Add Skill"
          columns={[
            { key: 'name', label: 'Skill Name' },
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
          ]}
          fields={[
            { key: 'name', label: 'Skill Name', required: true },
            {
              key: 'category',
              label: 'Category',
              type: 'select',
              required: true,
              defaultValue: 'Technical',
              options: ['Technical', 'Communication', 'Programming', 'Design', 'Certification', 'Workshop', 'Other'].map(
                (v) => ({ label: v, value: v })
              ),
            },
            { key: 'description', label: 'Description', type: 'textarea' },
          ]}
        />
      )}

      {tab === 'Courses & Workshops' && (
        <EntityCrudPanel
          entity="skill_courses"
          title="Courses & Workshops"
          description="Manage online courses, bootcamps, certifications, and campus workshops."
          addLabel="Add Course"
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'provider', label: 'Provider' },
            { key: 'format', label: 'Format' },
            { key: 'duration_hours', label: 'Hours', mono: true },
            { key: 'instructor', label: 'Instructor' },
          ]}
          fields={[
            { key: 'skill_id', label: 'Skill ID (UUID)' },
            { key: 'title', label: 'Title', required: true },
            { key: 'provider', label: 'Provider' },
            {
              key: 'format',
              label: 'Format',
              type: 'select',
              required: true,
              defaultValue: 'Online Course',
              options: ['Online Course', 'Workshop', 'Training Programme', 'Certification'].map((v) => ({
                label: v,
                value: v,
              })),
            },
            { key: 'duration_hours', label: 'Duration (Hours)', type: 'number' },
            { key: 'instructor', label: 'Instructor' },
            { key: 'start_date', label: 'Start Date', type: 'date' },
            { key: 'end_date', label: 'End Date', type: 'date' },
          ]}
        />
      )}

      {tab === 'Student Progress' && (
        <EntityCrudPanel
          entity="student_skill_records"
          title="Student Skill Progress"
          description="Track completion percentages, proficiency tiers, and verified certificates."
          addLabel="Add Skill Record"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'title', label: 'Course / Skill' },
            { key: 'proficiency', label: 'Proficiency' },
            { key: 'progress_pct', label: 'Progress', mono: true, format: (v) => `${v ?? 0}%` },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'skill_course_id', label: 'Course ID (UUID)' },
            { key: 'title', label: 'Skill or Course Title', required: true },
            {
              key: 'proficiency',
              label: 'Proficiency',
              type: 'select',
              defaultValue: 'Intermediate',
              options: ['Beginner', 'Intermediate', 'Advanced', 'Certified'].map((v) => ({ label: v, value: v })),
            },
            { key: 'progress_pct', label: 'Progress (%)', type: 'number', defaultValue: 0 },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'In Progress',
              options: ['Enrolled', 'In Progress', 'Completed', 'Verified'].map((v) => ({ label: v, value: v })),
            },
            { key: 'completed_at', label: 'Completion Date', type: 'date' },
          ]}
        />
      )}
    </div>
  );
}
