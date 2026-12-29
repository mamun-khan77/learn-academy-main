// ========================================================
// KhanAcademy Frontend - Standardized Form Modal Container
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import React from 'react';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  submitText?: string;
  cancelText?: string;
  isSubmitting?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export function FormModal({
  isOpen,
  onClose,
  onSubmit,
  title,
  subtitle,
  children,
  submitText = 'সংরক্ষণ করুন',
  cancelText = 'বাতিল',
  isSubmitting = false,
  maxWidth = 'md',
}: FormModalProps) {
  if (!isOpen) return null;

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  }[maxWidth];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto sm:items-center sm:p-4">
      <div
        className={`relative w-full ${maxWidthClass} rounded-t-3xl bg-surface dark:bg-surface-dark border border-line dark:border-line-dark p-4 sm:rounded-2xl sm:p-6 shadow-lift dark:shadow-lift-dark animate-scale-up max-h-[92dvh] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-line dark:border-line-dark">
          <div>
            <h3 className="text-base font-bold text-ink dark:text-white">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white hover:bg-slate-100 dark:hover:bg-surface-darker transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto py-4 space-y-4">
          {children}

          {/* Footer Actions */}
          <div className="sticky bottom-0 z-10 -mx-1 mt-2 pt-4 border-t border-line dark:border-line-dark flex flex-col-reverse xs:flex-row xs:items-center xs:justify-end gap-2.5 bg-surface dark:bg-surface-dark pb-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-xs font-semibold"
            >
              {cancelText}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmitting}
              className="text-xs font-semibold shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  <span>সংরক্ষণ হচ্ছে...</span>
                </>
              ) : (
                submitText
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

