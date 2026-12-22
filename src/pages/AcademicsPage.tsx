import { useState } from 'react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';

const LIBRARY_IMG = '/src/assets/images/campus_library_commons_1797944795115.jpg';

const TABS = ['Courses', 'Subjects', 'Academic Years', 'Sections', 'Timetables'] as const;

export function AcademicsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Courses');
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
        <div className="lg:col-span-8 p-6 flex flex-col justify-center">
          <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
            Academic Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-xl">
            Manage courses, subjects, academic years, sections, and faculty timetables synchronized
            with EduSmart in the student portal.
          </p>
        </div>
        <div className="lg:col-span-4 h-36 lg:h-auto relative bg-[#10182B]">
          {!imgFailed && (
            <img
              src={LIBRARY_IMG}
              alt="Modern college library commons"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === t
                ? 'bg-[#10182B] text-white dark:bg-[#3867FF]'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#10182B] dark:hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Courses' && (
        <EntityCrudPanel
          entity="courses"
          title="Courses"
          description="Undergraduate and postgraduate degree programmes mapped to departments."
          addLabel="Add Course"
          columns={[
            { key: 'code', label: 'Code', mono: true },
            { key: 'name', label: 'Course Name' },
            { key: 'degree_level', label: 'Level' },
            { key: 'duration_years', label: 'Years', mono: true },
            { key: 'is_archived', label: 'Status', format: (v) => (v ? 'Archived' : 'Active') },
          ]}
          fields={[
            { key: 'code', label: 'Course Code', required: true },
            { key: 'name', label: 'Course Name', required: true },
            { key: 'department_id', label: 'Department ID (UUID)', required: true },
            {
              key: 'degree_level',
              label: 'Degree Level',
              type: 'select',
              defaultValue: 'Undergraduate',
              options: [
                { label: 'Undergraduate', value: 'Undergraduate' },
                { label: 'Postgraduate', value: 'Postgraduate' },
                { label: 'Diploma', value: 'Diploma' },
              ],
            },
            { key: 'duration_years', label: 'Duration (Years)', type: 'number', defaultValue: 4 },
            { key: 'is_archived', label: 'Archived', type: 'boolean', defaultValue: false },
          ]}
        />
      )}

      {tab === 'Subjects' && (
        <EntityCrudPanel
          entity="subjects"
          title="Subjects"
          description="Core, elective, lab, and project subjects assigned to semesters and faculty."
          addLabel="Add Subject"
          columns={[
            { key: 'code', label: 'Code', mono: true },
            { key: 'name', label: 'Subject Name' },
            { key: 'semester_number', label: 'Semester', mono: true },
            { key: 'credits', label: 'Credits', mono: true },
            { key: 'subject_type', label: 'Type' },
            { key: 'faculty_name', label: 'Faculty' },
          ]}
          fields={[
            { key: 'code', label: 'Subject Code', required: true },
            { key: 'name', label: 'Subject Name', required: true },
            { key: 'department_id', label: 'Department ID (UUID)', required: true },
            { key: 'semester_number', label: 'Semester', type: 'number', required: true, defaultValue: 1 },
            { key: 'credits', label: 'Credits', type: 'number', defaultValue: 3 },
            {
              key: 'subject_type',
              label: 'Type',
              type: 'select',
              defaultValue: 'Core',
              options: ['Core', 'Elective', 'Lab', 'Project'].map((v) => ({ label: v, value: v })),
            },
            { key: 'faculty_name', label: 'Assigned Faculty' },
          ]}
        />
      )}

      {tab === 'Academic Years' && (
        <EntityCrudPanel
          entity="academic_years"
          title="Academic Years"
          description="Define academic calendars and active sessions."
          addLabel="Add Academic Year"
          columns={[
            { key: 'label', label: 'Label', mono: true },
            { key: 'start_date', label: 'Start Date', mono: true },
            { key: 'end_date', label: 'End Date', mono: true },
            { key: 'is_current', label: 'Current', format: (v) => (v ? 'Current' : 'Inactive') },
          ]}
          fields={[
            { key: 'label', label: 'Label', required: true, placeholder: '2026-2027' },
            { key: 'start_date', label: 'Start Date', type: 'date', required: true },
            { key: 'end_date', label: 'End Date', type: 'date', required: true },
            { key: 'is_current', label: 'Mark as current academic year', type: 'boolean' },
          ]}
        />
      )}

      {tab === 'Sections' && (
        <EntityCrudPanel
          entity="sections"
          title="Sections"
          description="Manage cohort sections, class advisors, and seat capacity."
          addLabel="Add Section"
          columns={[
            { key: 'name', label: 'Section' },
            { key: 'year_of_study', label: 'Year', mono: true },
            { key: 'advisor_name', label: 'Advisor' },
            { key: 'capacity', label: 'Capacity', mono: true },
          ]}
          fields={[
            { key: 'department_id', label: 'Department ID (UUID)', required: true },
            { key: 'year_of_study', label: 'Year of Study', type: 'number', required: true, defaultValue: 1 },
            { key: 'name', label: 'Section Name', required: true, placeholder: 'A' },
            { key: 'advisor_name', label: 'Class Advisor' },
            { key: 'capacity', label: 'Capacity', type: 'number', defaultValue: 60 },
          ]}
        />
      )}

      {tab === 'Timetables' && (
        <EntityCrudPanel
          entity="timetables"
          title="Timetables"
          description="Schedule weekly lectures, labs, rooms, and assigned faculty."
          addLabel="Add Slot"
          columns={[
            { key: 'day_of_week', label: 'Day' },
            { key: 'start_time', label: 'Start', mono: true },
            { key: 'end_time', label: 'End', mono: true },
            { key: 'room_number', label: 'Room', mono: true },
            { key: 'faculty_name', label: 'Faculty' },
          ]}
          fields={[
            { key: 'department_id', label: 'Department ID (UUID)', required: true },
            { key: 'subject_id', label: 'Subject ID (UUID)', required: true },
            {
              key: 'day_of_week',
              label: 'Day of Week',
              type: 'select',
              required: true,
              options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => ({
                label: d,
                value: d,
              })),
            },
            { key: 'start_time', label: 'Start Time', type: 'time', required: true },
            { key: 'end_time', label: 'End Time', type: 'time', required: true },
            { key: 'room_number', label: 'Room Number' },
            { key: 'faculty_name', label: 'Faculty Name' },
          ]}
        />
      )}
    </div>
  );
}
