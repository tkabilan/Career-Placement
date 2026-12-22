import { useState, useEffect, type ReactNode } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  CalendarCheck,
  Award,
  Trophy,
  Lightbulb,
  Bus,
  Home,
  Briefcase,
  BarChart3,
  Megaphone,
  UserCog,
  ShieldCheck,
  Settings,
  Search,
  Bell,
  HelpCircle,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { PortalLogo } from './PortalBrand';
import { ConnectionBanner } from './ConnectionBanner';
import { Modal } from './Modal';
import { usePortal } from '../context/PortalContext';
import { hasModuleAccess, ROLE_LABELS } from '../lib/rbac';
import { apiRequest } from '../lib/api';

interface NavItem {
  to: string;
  label: string;
  moduleKey: string;
  icon: typeof LayoutDashboard;
  group: 'Core' | 'Academics' | 'Campus Life' | 'Administration';
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Overview', moduleKey: 'overview', icon: LayoutDashboard, group: 'Core' },
  { to: '/students', label: 'Student Management', moduleKey: 'students', icon: Users, group: 'Core' },
  { to: '/departments', label: 'Departments', moduleKey: 'departments', icon: Building2, group: 'Academics' },
  { to: '/academics', label: 'Academic Management', moduleKey: 'academics', icon: BookOpen, group: 'Academics' },
  { to: '/attendance', label: 'Attendance', moduleKey: 'attendance', icon: CalendarCheck, group: 'Academics' },
  { to: '/examinations', label: 'Examination & Results', moduleKey: 'examinations', icon: Award, group: 'Academics' },
  { to: '/sports', label: 'Sports Management', moduleKey: 'sports', icon: Trophy, group: 'Campus Life' },
  { to: '/skills', label: 'Skill Development', moduleKey: 'skills', icon: Lightbulb, group: 'Campus Life' },
  { to: '/transport', label: 'Transportation', moduleKey: 'transport', icon: Bus, group: 'Campus Life' },
  { to: '/hostel', label: 'Hostel Management', moduleKey: 'hostel', icon: Home, group: 'Campus Life' },
  { to: '/placement', label: 'Career & Placement', moduleKey: 'placement', icon: Briefcase, group: 'Campus Life' },
  { to: '/reports', label: 'Reports & Analytics', moduleKey: 'reports', icon: BarChart3, group: 'Administration' },
  { to: '/announcements', label: 'Announcements', moduleKey: 'announcements', icon: Megaphone, group: 'Administration' },
  { to: '/staff', label: 'Staff Management', moduleKey: 'staff', icon: UserCog, group: 'Administration' },
  { to: '/audit-logs', label: 'Audit Logs', moduleKey: 'audit_logs', icon: ShieldCheck, group: 'Administration' },
  { to: '/settings', label: 'Settings', moduleKey: 'settings', icon: Settings, group: 'Administration' },
];

const NAV_GROUPS: NavItem['group'][] = ['Core', 'Academics', 'Campus Life', 'Administration'];

interface SearchResults {
  students: { id: string; full_name: string; register_number: string; status: string }[];
  departments: { id: string; code: string; name: string }[];
  announcements: { id: string; title: string; status: string }[];
}

export function AppLayout({ children }: { children: ReactNode }) {
  const {
    user,
    config,
    logout,
    exitSetupWorkspace,
    theme,
    toggleTheme,
    notifications,
    markNotificationRead,
  } = usePortal();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!searchOpen || searchTerm.trim().length < 2 || !user) {
      setSearchResults(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiRequest<SearchResults>(
          `/api/search?q=${encodeURIComponent(searchTerm.trim())}`
        );
        setSearchResults(res);
      } catch {
        setSearchResults(null);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchOpen, searchTerm, user]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    hasModuleAccess(user?.role || null, item.moduleKey)
  );

  const renderSidebarContent = () => (
    <div className="h-full flex flex-col bg-[#10182B] text-slate-300">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <PortalLogo inverted />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary modules">
        {NAV_GROUPS.map((group) => {
          const items = visibleNavItems.filter((i) => i.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group}>
              <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-400/80 tracking-wide">
                {group}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-[#3867FF] text-white'
                            : 'text-slate-300 hover:text-white hover:bg-white/8'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 shrink-0">
        <a
          href={config?.studentPortalUrl || 'https://campus-connect-1-ivory.vercel.app/'}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/8 transition-colors"
        >
          <span className="truncate">Student Portal</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7FC] dark:bg-[#0B1120] text-[#10182B] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#10182B]/60 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-50 w-[264px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#E4E8F2] dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-full max-w-sm flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-[#F5F7FC] dark:bg-slate-800/70 text-xs text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Search students, departments, notices...</span>
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-slate-400 shrink-0">
                Ctrl K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#3867FF] text-white text-[9px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#E4E8F2] dark:border-slate-800">
                    <span className="text-xs font-semibold text-[#10182B] dark:text-white">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Close notifications"
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E4E8F2] dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                        {user
                          ? 'No notifications yet. Events from imports, registrations, and announcements appear here.'
                          : 'Connect Supabase and sign in to receive real-time database notifications.'}
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => void markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F5F7FC] dark:hover:bg-slate-800/70 transition-colors ${
                            n.is_read ? 'opacity-65' : ''
                          }`}
                        >
                          <p className="text-xs font-medium text-[#10182B] dark:text-slate-100">
                            {n.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help and integration guide"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <div className="h-6 w-px bg-[#E4E8F2] dark:bg-slate-700 mx-1 hidden sm:block" />

            <div className="hidden sm:flex items-center gap-2.5 pr-1">
              <div className="w-8 h-8 rounded-lg bg-[#10182B] dark:bg-[#3867FF] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {user ? user.full_name.slice(0, 2).toUpperCase() : 'CC'}
              </div>
              <div className="leading-tight max-w-[140px]">
                <p className="text-xs font-medium text-[#10182B] dark:text-slate-100 truncate">
                  {user ? user.full_name : 'Setup Workspace'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user ? ROLE_LABELS[user.role] : 'Unconnected'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => (user ? void logout() : exitSetupWorkspace())}
              aria-label={user ? 'Log out' : 'Return to sign in'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">{user ? 'Logout' : 'Sign In'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <ConnectionBanner />
          {children}
        </main>
      </div>

      {/* Global Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Global Search"
        subtitle="Search across authorized student profiles, departments, and announcements"
        size="md"
      >
        <input
          type="search"
          autoFocus
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Type a name, register number, department code..."
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-[#F5F7FC] dark:bg-slate-800 text-[#10182B] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3867FF]/30"
        />
        <div className="mt-4 space-y-4">
          {!user ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sign in with a connected Supabase account to run live database searches.
            </p>
          ) : searchTerm.trim().length < 2 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter at least 2 characters to search live records.
            </p>
          ) : !searchResults ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Searching...</p>
          ) : searchResults.students.length === 0 &&
            searchResults.departments.length === 0 &&
            searchResults.announcements.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No matching records found for “{searchTerm}”.
            </p>
          ) : (
            <>
              {searchResults.students.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-slate-500 mb-1.5">Students</p>
                  <div className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                    {searchResults.students.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/students/${s.id}`);
                        }}
                        className="w-full text-left py-2 flex items-center justify-between text-xs hover:text-[#3867FF]"
                      >
                        <span className="font-medium">{s.full_name}</span>
                        <span className="font-mono text-slate-500">
                          {s.register_number} · {s.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {searchResults.departments.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-slate-500 mb-1.5">Departments</p>
                  <div className="divide-y divide-[#E4E8F2] dark:divide-slate-800">
                    {searchResults.departments.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/departments');
                        }}
                        className="w-full text-left py-2 flex items-center justify-between text-xs hover:text-[#3867FF]"
                      >
                        <span className="font-medium">{d.name}</span>
                        <span className="font-mono text-slate-500">{d.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* Help Modal */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="CAMPUS CONNECT Portal Guide"
        subtitle="Shared backend integration, shortcuts, and role access overview"
        size="md"
      >
        <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div>
            <h3 className="font-semibold text-[#10182B] dark:text-white mb-1">
              Student App Integration
            </h3>
            <p>
              This administration portal connects directly to the same Supabase PostgreSQL project
              used by <span className="font-mono">campus-connect-1-ivory.vercel.app</span>. Changes
              to student records, academics, sports, skills, transport, hostel, and placement tables
              synchronize through shared relational tables guarded by Row Level Security.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#10182B] dark:text-white mb-1">
              Keyboard Shortcuts
            </h3>
            <p>
              Press <span className="font-mono">Ctrl + K</span> (or <span className="font-mono">Cmd + K</span>)
              to open global search, and <span className="font-mono">Escape</span> to close dialogs.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#10182B] dark:text-white mb-1">
              Security Safeguards
            </h3>
            <p>
              Access tokens remain strictly in browser memory. Private credentials such as{' '}
              <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span> stay exclusively on the
              server. Audit logs are append-only and cannot be modified by ordinary administrators.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
