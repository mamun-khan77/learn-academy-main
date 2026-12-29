// ========================================================
// KhanAcademy Frontend - RBAC Permission Hook
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { useAuth } from './useAuth';

export type AdminPermission =
  | 'student.view'
  | 'student.create'
  | 'student.update'
  | 'student.delete'
  | 'course.view'
  | 'course.create'
  | 'course.update'
  | 'course.delete'
  | 'enrollment.view'
  | 'enrollment.manage'
  | 'payment.view'
  | 'payment.reconcile'
  | 'payment.refund'
  | 'content.view'
  | 'content.manage'
  | 'settings.view'
  | 'settings.update'
  | 'admin.manage_permissions'
  | 'audit.view'
  | '*';

const ROLE_PERMISSIONS_MAP: Record<string, AdminPermission[]> = {
  SUPER_ADMIN: ['*'],
  ADMIN: [
    'student.view',
    'student.create',
    'student.update',
    'course.view',
    'course.create',
    'course.update',
    'course.delete',
    'enrollment.view',
    'enrollment.manage',
    'payment.view',
    'payment.reconcile',
    'content.view',
    'content.manage',
    'settings.view',
    'settings.update',
    'audit.view',
  ],
  ACCOUNTANT: [
    'payment.view',
    'payment.reconcile',
    'payment.refund',
    'enrollment.view',
    'student.view',
    'audit.view',
  ],
  CONTENT_MANAGER: [
    'course.view',
    'course.create',
    'course.update',
    'content.view',
    'content.manage',
    'settings.view',
    'settings.update',
  ],
  SUPPORT_MANAGER: [
    'student.view',
    'enrollment.view',
    'content.view',
    'content.manage',
  ],
  INSTRUCTOR: [
    'course.view',
    'enrollment.view',
  ],
  STUDENT: [],
};

export function usePermission() {
  const { user } = useAuth();

  const userRole = user?.role || 'STUDENT';
  const isSuperAdmin = userRole === 'SUPER_ADMIN';

  const hasPermission = (permission: AdminPermission | AdminPermission[]): boolean => {
    if (isSuperAdmin) return true;

    const allowedPermissions = ROLE_PERMISSIONS_MAP[userRole] || [];
    if (allowedPermissions.includes('*')) return true;

    if (Array.isArray(permission)) {
      return permission.some((p) => allowedPermissions.includes(p));
    }

    return allowedPermissions.includes(permission);
  };

  return {
    userRole,
    isSuperAdmin,
    hasPermission,
    can: hasPermission,
  };
}

