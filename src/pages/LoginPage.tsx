import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, ArrowRight, Database, Lock, Mail, ArrowLeft } from 'lucide-react';
import { PortalLogo } from '../components/PortalBrand';
import { usePortal } from '../context/PortalContext';
import { apiRequest } from '../lib/api';

const HERO_IMG = '/src/assets/images/campus_login_hero_1797944793662.jpg';

export function LoginPage() {
  const { config, login, enterSetupWorkspace, toast } = usePortal();
  const [mode, setMode] = useState<'login' | 'recover'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        const res = await apiRequest<{ message: string }>('/api/auth/recover', {
          method: 'POST',
          body: JSON.stringify({ email: email.trim() }),
        });
        setSuccessMsg(res.message);
        toast('Password recovery request submitted.', 'info');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F5F7FC] dark:bg-[#0B1120]">
      {/* Left Architectural Photo Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#10182B]">
        {!imgFailed ? (
          <img
            src={HERO_IMG}
            alt="Modern university administration atrium"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#10182B] via-[#1A243D] to-[#23325C]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#10182B]/90 via-[#10182B]/40 to-[#10182B]/30" />

        <div className="absolute inset-0 flex flex-col justify-between p-12 text-white">
          <PortalLogo inverted />
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-slate-300 mb-3">
              Institutional Administration · Shared Supabase Backend
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight leading-[1.15] text-white mb-4">
              Central data governance for every department on campus.
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed max-w-lg">
              Manage student records, attendance, examinations, hostel allocations, transport
              routes, sports, skills, and placements from one role-secured administration console
              synchronized with the CAMPUS CONNECT student portal.
            </p>
            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span>EduSmart</span>
              <span aria-hidden="true">·</span>
              <span>SportSphere</span>
              <span aria-hidden="true">·</span>
              <span>SkillForge</span>
              <span aria-hidden="true">·</span>
              <span>TransitSmart</span>
              <span aria-hidden="true">·</span>
              <span>HostelConnect</span>
              <span aria-hidden="true">·</span>
              <span>CareerPath</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8">
            <PortalLogo />
          </div>

          <div className="mb-8">
            <h2 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
              {mode === 'login' ? 'Administrator Sign In' : 'Recover Password'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              {mode === 'login'
                ? 'Sign in with your authorized college staff or administrator account.'
                : 'Enter your registered institutional email to receive a recovery link.'}
            </p>
          </div>

          {/* Connection Readiness Notice */}
          {config && !config.supabaseConfigured && (
            <div className="mb-6 p-4 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800">
              <div className="flex items-start gap-2.5">
                <Database className="w-4 h-4 text-[#3867FF] shrink-0 mt-0.5" />
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <p className="font-semibold text-[#10182B] dark:text-white mb-1">
                    Existing Supabase project not yet linked
                  </p>
                  <p>
                    Supply <span className="font-mono">SUPABASE_URL</span>,{' '}
                    <span className="font-mono">SUPABASE_ANON_KEY</span>, and{' '}
                    <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span> in environment
                    settings to enable live authentication and shared database access.
                  </p>
                  <button
                    type="button"
                    onClick={enterSetupWorkspace}
                    className="mt-3 inline-flex items-center gap-1.5 font-medium text-[#3867FF] hover:text-[#2952D6] transition-colors"
                  >
                    Open setup workspace &amp; schema migrations
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-200"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-200">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Institutional Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@college.edu"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#10182B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3867FF]/30 focus:border-[#3867FF]"
                />
              </div>
            </div>

            {mode === 'login' && (
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-2.5 text-sm rounded-lg border border-[#E4E8F2] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#10182B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3867FF]/30 focus:border-[#3867FF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-[#3867FF] focus:ring-[#3867FF]"
                  />
                  Remember email
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('recover');
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="text-xs font-medium text-[#3867FF] hover:text-[#2952D6]"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#3867FF] hover:bg-[#2952D6] text-white text-sm font-medium transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Sending recovery link...'
                : mode === 'login'
                ? 'Sign In to Portal'
                : 'Send Recovery Link'}
            </button>

            {mode === 'recover' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#10182B] dark:hover:text-white pt-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to sign in
              </button>
            )}
          </form>

          <div className="mt-8 pt-6 border-t border-[#E4E8F2] dark:border-slate-800 space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <p>
              Public administrator registration is disabled. Accounts are provisioned by the Super
              Administrator inside Supabase Auth and linked via <span className="font-mono">profiles</span>.
            </p>
            <p>
              Looking for the student-facing app? Visit{' '}
              <a
                href={config?.studentPortalUrl || 'https://campus-connect-1-ivory.vercel.app/'}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#3867FF] hover:underline font-medium"
              >
                CAMPUS CONNECT Student Portal
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
