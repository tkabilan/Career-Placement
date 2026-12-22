import { useState } from 'react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';

const SPORTS_IMG = '/src/assets/images/campus_sports_complex_1797944795274.jpg';
const TABS = ['Sports', 'Teams', 'Registrations', 'Tournaments'] as const;

export function SportsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Sports');
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
        <div className="lg:col-span-8 p-6 flex flex-col justify-center">
          <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
            Sports Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-xl">
            Manage athletic disciplines, squads, coaches, player registrations, tournaments, and
            achievements synchronized with SportSphere.
          </p>
        </div>
        <div className="lg:col-span-4 h-36 lg:h-auto relative bg-[#10182B]">
          {!imgFailed && (
            <img
              src={SPORTS_IMG}
              alt="College outdoor athletic track and sports pavilion"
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
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
              tab === t ? 'bg-[#10182B] text-white dark:bg-[#3867FF]' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Sports' && (
        <EntityCrudPanel
          entity="sports"
          title="Sports Disciplines"
          description="Cricket, Football, Basketball, Volleyball, Badminton, Athletics, and other college sports."
          addLabel="Add Sport"
          columns={[
            { key: 'name', label: 'Sport Name' },
            { key: 'category', label: 'Category' },
            { key: 'coach_name', label: 'Coach' },
            { key: 'venue', label: 'Venue' },
            { key: 'max_squad_size', label: 'Max Squad', mono: true },
          ]}
          fields={[
            { key: 'name', label: 'Sport Name', required: true },
            {
              key: 'category',
              label: 'Category',
              type: 'select',
              required: true,
              defaultValue: 'Cricket',
              options: ['Cricket', 'Football', 'Basketball', 'Volleyball', 'Badminton', 'Athletics', 'Other'].map(
                (v) => ({ label: v, value: v })
              ),
            },
            { key: 'coach_name', label: 'Coach Name' },
            { key: 'coach_phone', label: 'Coach Phone' },
            { key: 'venue', label: 'Venue' },
            { key: 'max_squad_size', label: 'Max Squad Size', type: 'number' },
          ]}
        />
      )}

      {tab === 'Teams' && (
        <EntityCrudPanel
          entity="teams"
          title="Teams"
          description="Manage official squads, captains, coaches, and seasons."
          addLabel="Add Team"
          columns={[
            { key: 'name', label: 'Team Name' },
            { key: 'coach_name', label: 'Coach' },
            { key: 'season', label: 'Season', mono: true },
          ]}
          fields={[
            { key: 'sport_id', label: 'Sport ID (UUID)', required: true },
            { key: 'name', label: 'Team Name', required: true },
            { key: 'captain_student_id', label: 'Captain Student ID (UUID)' },
            { key: 'coach_name', label: 'Coach Name' },
            { key: 'season', label: 'Season', placeholder: '2026-27' },
          ]}
        />
      )}

      {tab === 'Registrations' && (
        <EntityCrudPanel
          entity="sports_registrations"
          title="Player Registrations"
          description="Link students to sports, positions, jerseys, and achievements."
          addLabel="Register Player"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'position', label: 'Position' },
            { key: 'jersey_number', label: 'Jersey', mono: true },
            { key: 'achievement', label: 'Achievement' },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'sport_id', label: 'Sport ID (UUID)', required: true },
            { key: 'team_id', label: 'Team ID (UUID)' },
            { key: 'position', label: 'Position' },
            { key: 'jersey_number', label: 'Jersey Number' },
            { key: 'achievement', label: 'Achievement' },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Active',
              options: ['Active', 'Pending', 'Inactive'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Tournaments' && (
        <EntityCrudPanel
          entity="tournaments"
          title="Tournaments & Schedules"
          description="Track upcoming fixtures, venues, and completed tournament outcomes."
          addLabel="Schedule Tournament"
          columns={[
            { key: 'title', label: 'Tournament' },
            { key: 'venue', label: 'Venue' },
            { key: 'start_date', label: 'Start Date', mono: true },
            { key: 'status', label: 'Status' },
            { key: 'result_summary', label: 'Result' },
          ]}
          fields={[
            { key: 'sport_id', label: 'Sport ID (UUID)', required: true },
            { key: 'title', label: 'Title', required: true },
            { key: 'venue', label: 'Venue' },
            { key: 'start_date', label: 'Start Date', type: 'date', required: true },
            { key: 'end_date', label: 'End Date', type: 'date' },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Scheduled',
              options: ['Scheduled', 'Ongoing', 'Completed', 'Cancelled'].map((v) => ({ label: v, value: v })),
            },
            { key: 'result_summary', label: 'Result Summary', type: 'textarea' },
          ]}
        />
      )}
    </div>
  );
}
