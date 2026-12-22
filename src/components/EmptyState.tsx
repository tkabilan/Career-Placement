import type { ReactNode } from 'react';
import { Database } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-11 h-11 rounded-xl bg-[#F5F7FC] dark:bg-slate-800 border border-[#E4E8F2] dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 mb-4">
        {icon || <Database className="w-5 h-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[#10182B] dark:text-slate-100 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed mb-5">
        {description}
      </p>
      {action}
    </div>
  );
}
