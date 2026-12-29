import type { ReactNode } from 'react';

type BadgeTone = 'primary' | 'secondary' | 'accent' | 'success' | 'neutral' | 'danger';

const tones: Record<BadgeTone, string> = {
  primary:
    'bg-primary text-white border border-primary dark:bg-white dark:text-primary dark:border-white',
  secondary:
    'bg-white text-primary border border-primary/20 dark:bg-surface-dark dark:text-white dark:border-white/20',
  accent:
    'bg-accent text-white border border-accent',
  success:
    'bg-accent/10 text-accent border border-accent/30 dark:bg-accent/20 dark:text-accent dark:border-accent/40',
  neutral:
    'bg-white dark:bg-surface-dark text-primary dark:text-white border border-primary/15 dark:border-white/15',
  danger:
    'bg-danger-50 text-danger-600 border border-danger-200 dark:bg-danger-950/60 dark:text-danger-300 dark:border-danger-800',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
