// ========================================================
// KhanAcademy Frontend - Reusable PasswordInput Component
// Features: Show/Hide toggle, 5-second auto-hide, accessible
// Colors: Deep Teal (#073B3A), White (#FFFFFF), Accent (#10B981)
// ========================================================

import { forwardRef, useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  leftIcon?: ReactNode;
  hasLeftIcon?: boolean;
  containerClassName?: string;
  autoHideDuration?: number;
  showToggle?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  {
    leftIcon,
    hasLeftIcon,
    containerClassName = '',
    className = '',
    autoHideDuration = 5000,
    showToggle = true,
    disabled = false,
    ...props
  },
  ref
) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleToggle = () => {
    if (disabled) return;

    if (visible) {
      // Manual hide immediately
      clearTimer();
      setVisible(false);
    } else {
      // Show and automatically hide after autoHideDuration (default 5000ms = 5 seconds)
      clearTimer();
      setVisible(true);
      if (autoHideDuration > 0) {
        timerRef.current = setTimeout(() => {
          setVisible(false);
          timerRef.current = null;
        }, autoHideDuration);
      }
    }
  };

  // Base styling for password input
  const defaultBaseClass =
    'w-full rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark py-2.5 text-xs sm:text-sm text-primary dark:text-white placeholder:text-primary/40 dark:placeholder:text-white/40 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

  // Determine left padding based on whether left icon exists
  const isLeftIconPresent = Boolean(leftIcon || hasLeftIcon);
  const leftPadClass = isLeftIconPresent ? 'pl-10' : 'pl-3.5 sm:pl-4';
  const rightPadClass = showToggle ? 'pr-10 sm:pr-11' : 'pr-4';

  // Clean conflicting px- / pl- / pr- from custom className to guarantee correct spacing
  const cleanedCustomClass = className
    ? className
        .replace(/\bpx-\S+/g, '')
        .replace(/\bpl-\S+/g, '')
        .replace(/\bpr-\S+/g, '')
        .trim()
    : defaultBaseClass;

  const resolvedInputClass = `${cleanedCustomClass} ${leftPadClass} ${rightPadClass}`;

  return (
    <div className={`relative w-full ${containerClassName}`}>
      {leftIcon && (
        <div className="pointer-events-none absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-primary/40 dark:text-white/40">
          {leftIcon}
        </div>
      )}

      <input
        {...props}
        ref={ref}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={resolvedInputClass}
      />

      {showToggle && (
        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          tabIndex={0}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          title={
            visible
              ? 'পাসওয়ার্ড লুকান (৫ সেকেন্ড পর স্বয়ংক্রিয়ভাবে লুকাবে)'
              : 'পাসওয়ার্ড দেখুন'
          }
          className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-primary/50 dark:text-white/50 hover:text-accent dark:hover:text-accent focus:text-accent dark:focus:text-accent focus:outline-none focus:ring-2 focus:ring-accent/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {visible ? (
            <EyeOff className="h-4 w-4 text-accent animate-fade-in" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4 transition-transform active:scale-90" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
});

PasswordInput.displayName = 'PasswordInput';
export default PasswordInput;
