export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-800 active:bg-primary-900 shadow-sm hover:shadow',
  secondary:
    'bg-white text-primary border border-primary/20 hover:bg-primary/5 active:bg-primary/10 shadow-sm',
  accent:
    'bg-accent text-white hover:bg-accent-600 active:bg-accent-700 shadow-sm hover:shadow',
  outline:
    'border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent hover:text-accent dark:hover:text-accent hover:bg-primary/5 dark:hover:bg-primary/20',
  ghost:
    'text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent',
  danger:
    'bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 shadow-sm',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs sm:text-sm',
  md: 'h-11 px-5 text-sm sm:text-base',
  lg: 'h-12 px-6 text-base font-bold',
};

export function buttonClass(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra = '',
): string {
  return [base, variants[variant], sizes[size], extra].filter(Boolean).join(' ');
}
