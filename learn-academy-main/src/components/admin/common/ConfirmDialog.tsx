// ========================================================
// KhanAcademy Frontend - Destructive Action Confirm Dialog
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import React, { useState, useEffect } from 'react';
import { AlertTriangle, AlertOctagon, Info, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description?: string;
  titleBn?: string;
  titleEn?: string;
  messageBn?: string;
  messageEn?: string;
  confirmText?: string;
  cancelText?: string;
  confirmTextBn?: string;
  confirmTextEn?: string;
  variant?: 'danger' | 'warning' | 'primary';
  requireMatchText?: string;
  isSubmitting?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'নিশ্চিত করুন',
  cancelText = 'বাতিল',
  confirmTextBn,
  confirmTextEn,
  variant = 'danger',
  requireMatchText,
  isSubmitting = false,
  loading = false,
  titleBn,
  titleEn,
  messageBn,
  messageEn,
}: ConfirmDialogProps) {
  const { pick } = useLanguage();
  const [matchInput, setMatchInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMatchInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const resolvedTitle = title || pick(titleBn || '', titleEn || '') || '';
  const resolvedDescription = description || pick(messageBn || '', messageEn || '') || '';
  const resolvedConfirmText = confirmTextBn || confirmTextEn
    ? pick(confirmTextBn || confirmText, confirmTextEn || confirmText)
    : confirmText;
  const submitting = isSubmitting || loading;

  const isMatchValid = !requireMatchText || matchInput.trim() === requireMatchText.trim();

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          icon: <AlertOctagon className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
          iconBg: 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900',
          confirmBtn: 'bg-rose-600 hover:bg-rose-700 text-white',
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
          iconBg: 'bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900',
          confirmBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
        };
      default:
        return {
          icon: <Info className="h-6 w-6 text-primary-600 dark:text-primary-400" />,
          iconBg: 'bg-primary-50 dark:bg-primary-950/60 border border-primary-200 dark:border-primary-900',
          confirmBtn: 'bg-primary-600 hover:bg-primary-700 text-white',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4">
      <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl bg-surface dark:bg-surface-dark border border-line dark:border-line-dark p-4 sm:p-6 sm:rounded-2xl shadow-lift dark:shadow-lift-dark animate-scale-up">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={submitting}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white hover:bg-slate-100 dark:hover:bg-surface-darker transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Content */}
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}>
            {styles.icon}
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-ink dark:text-white">{resolvedTitle}</h3>
            <p className="mt-1 text-xs text-ink-muted dark:text-slate-300 leading-relaxed">
              {resolvedDescription}
            </p>

            {/* Optional required string verification */}
            {requireMatchText && (
              <div className="mt-4 space-y-1.5">
                <label className="text-[11px] font-semibold text-ink-muted dark:text-slate-400">
                  নিশ্চিত করতে অনুগ্রহ করে <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">{requireMatchText}</span> লিখুন:
                </label>
                <input
                  type="text"
                  value={matchInput}
                  onChange={(e) => setMatchInput(e.target.value)}
                  placeholder={requireMatchText}
                  disabled={submitting}
                  className="w-full px-3 py-2 rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-canvas-dark text-ink dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-secondary-500 transition-all"
                />
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={submitting}
            className="text-xs font-semibold"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={!isMatchValid || submitting}
            className={`text-xs font-semibold ${styles.confirmBtn} disabled:opacity-50`}
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                <span>প্রক্রিয়াকরণ...</span>
              </>
            ) : (
              resolvedConfirmText
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

