import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ArrowUpRight, Users, Building2, UserCog, CalendarCheck, Award, Home, Bus, Trophy, Lightbulb, Briefcase } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { apiRequest } from '../lib/api';
import { EmptyState } from '../components/EmptyState';
import type { DashboardOverview } from '../lib/types';

const BANNER_IMG = '/src/assets/images/campus_overview_banner_1797944794772.jpg';
const CHART_COLORS = ['#3867FF', '#7657E8', '#10182B', '#0EA5E9', '#10B981'];

export function OverviewPage() {
  const { user, config } = usePortal();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  useEffect(() => {
    if (!user) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    apiRequest<DashboardOverview>('/api/dashboard/overview')
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load overview.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const stats = data?.stats;
  const fmt = (val: number | null | undefined, suffix = '') => {
    if (val === null || val === undefined) return '—';
    return `${val.toLocaleString()}${suffix}`;
  };

  const primaryKpis = [
    {
      label: 'Total Students',
      value: stats ? stats.totalStudents.toLocaleString() : '0',
      sub: stats ? `${stats.activeStudents.toLocaleString()} active` : 'No database connected',
      icon: Users,
      to: '/students',
    },
    {
      label: 'Departments',
      value: stats ? stats.totalDepartments.toLocaleString() : '0',
      sub: 'Academic units',
      icon: Building2,
      to: '/departments',
    },
    {
      label: 'Total Staff',
      value: stats ? stats.totalStaff.toLocaleString() : '0',
      sub: stats ? `${stats.activeStaff.toLocaleString()} active` : 'Authorized personnel',
      icon: UserCog,
      to: '/staff',
    },
    {
      label: 'Attendance Rate',
      value: fmt(stats?.attendanceRate, '%'),
      sub: stats ? `${stats.attendanceRecordsCount.toLocaleString()} logs` : 'From attendance table',
      icon: CalendarCheck,
      to: '/attendance',
    },
    {
      label: 'Pass Rate',
      value: fmt(stats?.passRate, '%'),
      sub: stats?.averageScore !== null && stats?.averageScore !== undefined ? `Avg ${stats.averageScore}%` : 'Examination records',
      icon: Award,
      to: '/examinations',
    },
  ];

  const moduleStats = [
    { label: 'Hostel Occupancy', value: stats ? `${stats.hostelOccupied} / ${stats.hostelCapacity}` : '0 / 0', icon: Home, to: '/hostel' },
    { label: 'Transport Registrations', value: stats ? stats.transportRegistrations.toLocaleString() : '0', icon: Bus, to: '/transport' },
    { label: 'Sports Participation', value: stats ? stats.sportsRegistrations.toLocaleString() : '0', icon: Trophy, to: '/sports' },
    { label: 'Skill Enrollments', value: stats ? stats.skillRecords.toLocaleString() : '0', icon: Lightbulb, to: '/skills' },
    { label: 'Placed Students', value: stats ? `${stats.placedStudents} / ${stats.placementRecords}` : '0 / 0', icon: Briefcase, to: '/placement' },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <section className="relative rounded-xl overflow-hidden border border-[#E4E8F2] dark:border-slate-800 bg-[#10182B]">
        <div className="relative h-44 sm:h-48 w-full">
          {!bannerFailed ? (
            <img
              src={BANNER_IMG}
              alt="College campus quadrangle"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover object-center opacity-55"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-[#10182B] to-[#1E3361]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#10182B]/95 via-[#10182B]/70 to-[#10182B]/30" />
          <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs text-slate-300 mb-1">
                {config?.supabaseConfigured ? config.projectHost || 'Connected project' : 'Shared Supabase PostgreSQL Portal'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                Institutional Overview
              </h1>
              <p className="text-xs sm:text-sm text-slate-200/85 mt-1">
                Live operational metrics across student records, academics, campus services, and placement drives.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to="/students"
                className="px-4 py-2 rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                Manage Students
              </Link>
              <Link
                to="/reports"
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors whitespace-nowrap backdrop-blur-sm"
              >
                Export Reports
              </Link>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {primaryKpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="group p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 hover:border-[#3867FF]/50 transition-colors"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
                <span className="text-xs font-medium">{item.label}</span>
                <Icon className="w-4 h-4 text-[#3867FF]" />
              </div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#10182B] dark:text-white">
                {loading ? '…' : item.value}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between">
                <span className="truncate">{item.sub}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#3867FF] shrink-0" />
              </p>
            </Link>
          );
        })}
      </section>

      {/* Secondary Campus Service Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {moduleStats.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              to={m.to}
              className="px-4 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 hover:border-[#7657E8]/50 transition-colors flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F5F7FC] dark:bg-slate-800 flex items-center justify-center text-[#7657E8] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{m.label}</p>
                <p className="font-mono tabular-nums text-sm font-semibold text-[#10182B] dark:text-white">
                  {loading ? '…' : m.value}
                </p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Analytics Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
                Department-wise Student Distribution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculated directly from active Supabase department and student records
              </p>
            </div>
          </div>
          {!data || data.charts.byDepartment.length === 0 ? (
            <EmptyState
              title="No department distribution yet"
              description={
                user
                  ? 'Add departments and enroll students to visualize departmental distribution.'
                  : 'Connect your Supabase project and sign in to view live department analytics.'
              }
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.byDepartment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E8F2" vertical={false} />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#10182B',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" name="Students" fill="#3867FF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Module Participation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cross-module enrollments shared with the student portal
            </p>
          </div>
          {!data || data.charts.moduleParticipation.every((m) => m.count === 0) ? (
            <EmptyState
              title="No module enrollments recorded"
              description="Hostel, transport, sports, skills, and placement enrollments will appear here once recorded in Supabase."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.moduleParticipation} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E8F2" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="module" width={78} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#10182B',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" name="Records" fill="#7657E8" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Attendance Trends (Last 14 Recorded Days)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily presence ratio calculated from actual attendance entries
            </p>
          </div>
          {!data || data.charts.attendanceTrend.length === 0 ? (
            <EmptyState
              title="No attendance trend data"
              description="Record daily or subject-wise attendance to populate trend analytics."
            />
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.attendanceTrend}>
                  <defs>
                    <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3867FF" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#3867FF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E8F2" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#10182B',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="rate" name="Attendance %" stroke="#3867FF" fill="url(#attGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Year-wise Student Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current academic year cohort sizes
            </p>
          </div>
          {!data || data.charts.byYear.length === 0 ? (
            <EmptyState
              title="No year-wise cohorts yet"
              description="Student cohorts by academic year will display once student records are added."
            />
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.charts.byYear}
                    dataKey="count"
                    nameKey="year"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {data.charts.byYear.map((entry, idx) => (
                      <Cell key={entry.year} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Operational Lists */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Recent Registrations
            </h2>
            <Link to="/students" className="text-xs text-[#3867FF] hover:underline">
              View all
            </Link>
          </div>
          {!data || data.recentRegistrations.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6">
              No student registrations recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
              {data.recentRegistrations.map((s) => (
                <Link
                  key={s.id}
                  to={`/students/${s.id}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:text-[#3867FF] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#10182B] dark:text-slate-100 truncate">
                      {s.full_name}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {s.register_number} · {s.department_code}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                    {s.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Published Announcements
            </h2>
            <Link to="/announcements" className="text-xs text-[#3867FF] hover:underline">
              Manage
            </Link>
          </div>
          {!data || data.announcements.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6">
              No published announcements yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
              {data.announcements.map((a) => (
                <div key={a.id} className="py-2.5">
                  <p className="text-xs font-medium text-[#10182B] dark:text-slate-100">{a.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {a.priority} · {new Date(a.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Recent Activity
            </h2>
            <Link to="/audit-logs" className="text-xs text-[#3867FF] hover:underline">
              Audit trail
            </Link>
          </div>
          {!data || data.recentActivities.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6">
              Administrative activity logs appear here once signed in as an institution administrator.
            </p>
          ) : (
            <div className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
              {data.recentActivities.map((act) => (
                <div key={act.id} className="py-2.5">
                  <p className="text-xs font-medium text-[#10182B] dark:text-slate-100 font-mono">
                    {act.action}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {act.actor_email || act.actor_role} · {new Date(act.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
