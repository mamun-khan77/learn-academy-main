// ========================================================
// KhanAcademy Frontend - Unified Status & Role Badge
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Shield,
  ShieldCheck,
  User,
  GraduationCap,
  Briefcase,
  FileText,
  HelpCircle,
} from 'lucide-react';

export type BadgeVariant =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'COMPLETED'
  | 'PENDING'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PUBLISHED'
  | 'DRAFT'
  | 'UPCOMING'
  | 'ONGOING'
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'ACCOUNTANT'
  | 'CONTENT_MANAGER'
  | 'SUPPORT_MANAGER'
  | 'INSTRUCTOR'
  | 'STUDENT'
  | string;

export interface StatusBadgeProps {
  status: BadgeVariant;
  label?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, label, size = 'sm' }: StatusBadgeProps) {
  const s = String(status || '').toUpperCase();
  const displayLabel = label || s.replace(/_/g, ' ');

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  const iconSize = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  switch (s) {
    // ----------------------------------------------------
    // User / Account Status
    // ----------------------------------------------------
    case 'ACTIVE':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-accent/15 text-accent border border-accent/30 ${sizeClasses}`}>
          <CheckCircle2 className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    case 'INACTIVE':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 ${sizeClasses}`}>
          <Clock className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    case 'SUSPENDED':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800 ${sizeClasses}`}>
          <XCircle className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    // ----------------------------------------------------
    // Payment / Financial Status
    // ----------------------------------------------------
    case 'COMPLETED':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-accent/15 text-accent border border-accent/30 ${sizeClasses}`}>
          <CheckCircle2 className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    case 'PENDING':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30 ${sizeClasses}`}>
          <Clock className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    case 'FAILED':
    case 'CANCELLED':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800 ${sizeClasses}`}>
          <XCircle className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    case 'REFUNDED':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800 ${sizeClasses}`}>
          <AlertTriangle className={iconSize} />
          <span>{displayLabel}</span>
        </span>
      );

    // ----------------------------------------------------
    // Roles
    // ----------------------------------------------------
    case 'SUPER_ADMIN':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary text-white border border-primary ${sizeClasses}`}>
          <ShieldCheck className={iconSize} />
          <span>Super Admin</span>
        </span>
      );

    case 'ADMIN':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30 ${sizeClasses}`}>
          <Shield className={iconSize} />
          <span>Admin</span>
        </span>
      );

    case 'ACCOUNTANT':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30 ${sizeClasses}`}>
          <Briefcase className={iconSize} />
          <span>Accountant</span>
        </span>
      );

    case 'CONTENT_MANAGER':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30 ${sizeClasses}`}>
          <FileText className={iconSize} />
          <span>Content Mgr</span>
        </span>
      );

    case 'SUPPORT_MANAGER':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30 ${sizeClasses}`}>
          <HelpCircle className={iconSize} />
          <span>Support Mgr</span>
        </span>
      );

    case 'INSTRUCTOR':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30 ${sizeClasses}`}>
          <GraduationCap className={iconSize} />
          <span>Instructor</span>
        </span>
      );

    case 'STUDENT':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold bg-slate-50 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300 border border-slate-200 dark:border-slate-700 ${sizeClasses}`}>
          <User className={iconSize} />
          <span>Student</span>
        </span>
      );

    // ----------------------------------------------------
    // Fallback
    // ----------------------------------------------------
    default:
      return (
        <span className={`inline-flex items-center gap-1 rounded-full font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 ${sizeClasses}`}>
          <span>{displayLabel}</span>
        </span>
      );
  }
}

