import { Link } from 'react-router-dom';
import { Database, ArrowRight } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function ConnectionBanner() {
  const { config, user } = usePortal();

  if (config?.supabaseConfigured && config.schemaReady && user) {
    return null;
  }

  if (config?.supabaseConfigured && !config.schemaReady) {
    return (
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 no-print">
        <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <Database className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>
            Supabase credentials are set ({config.projectHost}), but expected tables were not yet
            detected. Review and apply the SQL migrations in Settings before saving records.
          </span>
        </div>
        <Link
          to="/settings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-900 dark:text-amber-200 hover:underline whitespace-nowrap shrink-0"
        >
          Open schema setup
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  if (!config?.supabaseConfigured) {
    return (
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 no-print">
        <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
          <Database className="w-4 h-4 shrink-0 mt-0.5 text-[#3867FF]" />
          <span>
            Database connection pending: configure <span className="font-mono">SUPABASE_URL</span>,{' '}
            <span className="font-mono">SUPABASE_ANON_KEY</span>, and{' '}
            <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span> to link your existing
            CAMPUS CONNECT project. Empty states are shown—no simulated data is displayed.
          </span>
        </div>
        <Link
          to="/settings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3867FF] hover:text-[#2952D6] whitespace-nowrap shrink-0"
        >
          Setup instructions
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return null;
}
