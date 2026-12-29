import { useEffect, useId, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}

export function Dialog({ open, onClose, title, children, maxWidth = 'sm:max-w-lg' }: DialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fixed inset-0 bg-canvas-dark/60 dark:bg-black/70 backdrop-blur-sm transition-opacity"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`animate-dialog-in relative flex max-h-[92dvh] w-full max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-t-3xl bg-surface dark:bg-surface-dark border border-line dark:border-line-dark shadow-lift dark:shadow-lift-dark sm:rounded-3xl ${maxWidth}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line dark:border-line-dark px-4 py-3.5 sm:px-6 bg-surface dark:bg-surface-dark">
          <h3 id={titleId} className="text-base sm:text-lg font-bold text-ink dark:text-white truncate">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-ink-muted dark:text-slate-400 hover:bg-canvas dark:hover:bg-surface-elevated hover:text-ink dark:hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 sm:p-6 text-ink dark:text-slate-200">
          {children}
        </div>
      </div>
    </div>
  );
}
