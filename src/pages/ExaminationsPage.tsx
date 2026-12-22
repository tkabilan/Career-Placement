import { useState } from 'react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';

export function ExaminationsPage() {
  const [tab, setTab] = useState<'examinations' | 'marks'>('examinations');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Examination &amp; Results
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Schedule internal and semester exams, enter validated subject marks, and preserve audit history for mark updates.
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setTab('examinations')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
            tab === 'examinations'
              ? 'bg-[#10182B] text-white dark:bg-[#3867FF]'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Examinations
        </button>
        <button
          type="button"
          onClick={() => setTab('marks')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
            tab === 'marks'
              ? 'bg-[#10182B] text-white dark:bg-[#3867FF]'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Subject Marks &amp; Grades
        </button>
      </div>

      {tab === 'examinations' ? (
        <EntityCrudPanel
          entity="examinations"
          title="Examinations"
          description="Published examinations become visible to students inside EduSmart."
          addLabel="Schedule Exam"
          columns={[
            { key: 'title', label: 'Examination Title' },
            { key: 'exam_type', label: 'Type' },
            { key: 'academic_year', label: 'Year', mono: true },
            { key: 'semester', label: 'Sem', mono: true },
            { key: 'start_date', label: 'Start Date', mono: true },
            { key: 'published', label: 'Visibility', format: (v) => (v ? 'Published' : 'Draft') },
          ]}
          fields={[
            { key: 'title', label: 'Title', required: true },
            {
              key: 'exam_type',
              label: 'Type',
              type: 'select',
              required: true,
              defaultValue: 'Internal',
              options: ['Internal', 'Semester', 'Practical', 'Model'].map((v) => ({ label: v, value: v })),
            },
            { key: 'academic_year', label: 'Academic Year', required: true, placeholder: '2026-2027' },
            { key: 'semester', label: 'Semester', type: 'number', required: true, defaultValue: 1 },
            { key: 'start_date', label: 'Start Date', type: 'date' },
            { key: 'end_date', label: 'End Date', type: 'date' },
            { key: 'published', label: 'Publish results to EduSmart', type: 'boolean', defaultValue: false },
          ]}
        />
      ) : (
        <EntityCrudPanel
          entity="examination_marks"
          title="Examination Marks"
          description="Previous marks are retained automatically on authorized edits."
          addLabel="Enter Marks"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'obtained_marks', label: 'Obtained', mono: true },
            { key: 'max_marks', label: 'Max', mono: true },
            { key: 'previous_marks', label: 'Previous', mono: true, format: (v) => (v !== null && v !== undefined ? String(v) : '—') },
            { key: 'grade', label: 'Grade', mono: true },
            { key: 'result_status', label: 'Result' },
          ]}
          fields={[
            { key: 'examination_id', label: 'Examination ID (UUID)', required: true },
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'subject_id', label: 'Subject ID (UUID)', required: true },
            { key: 'max_marks', label: 'Maximum Marks', type: 'number', required: true, defaultValue: 100 },
            { key: 'obtained_marks', label: 'Obtained Marks', type: 'number', required: true },
            { key: 'grade', label: 'Grade', placeholder: 'A+' },
            { key: 'grade_points', label: 'Grade Points', type: 'number' },
            {
              key: 'result_status',
              label: 'Result Status',
              type: 'select',
              required: true,
              defaultValue: 'Pass',
              options: ['Pass', 'Fail', 'Absent', 'Withheld'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}
    </div>
  );
}
