// ========================================================
// KhanAcademy Backend - RBAC Permissions Catalog & Mappings
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { Role } from '@prisma/client';

export type Permission =
  // Student & User Management
  | 'student.view'
  | 'student.create'
  | 'student.update'
  | 'student.delete'

  // Course & Curriculum Management
  | 'course.view'
  | 'course.create'
  | 'course.update'
  | 'course.delete'

  // Enrollment Management
  | 'enrollment.view'
  | 'enrollment.manage'

  // Payment & Financial Management
  | 'payment.view'
  | 'payment.reconcile'
  | 'payment.refund'

  // Content, Workshop & Lead Management (CMS)
  | 'content.view'
  | 'content.manage'

  // System Configuration & Settings
  | 'settings.view'
  | 'settings.update'

  // Administrative Role & RBAC Governance
  | 'admin.manage_permissions'
  | 'audit.view'
  | '*'; // Wildcard super admin power

/**
 * Standard default permissions associated with each platform role.
 * SUPER_ADMIN has '*' which bypasses all permission barriers.
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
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
    'course.create',
    'course.update',
    'course.delete',
    'enrollment.view',
  ],

  STUDENT: [],
};

/**
 * Checks whether a given role holds the requested permission,
 * taking into account role defaults and optional custom user overrides.
 */
export function hasPermission(
  role: Role,
  requiredPermission: Permission,
  customPermissions?: string[]
): boolean {
  if (role === Role.SUPER_ADMIN) {
    return true;
  }

  if (role === Role.INSTRUCTOR && customPermissions !== undefined) {
    return customPermissions.includes('*') || customPermissions.includes(requiredPermission);
  }

  // Check custom override list first if present
  if (customPermissions && customPermissions.length > 0) {
    if (customPermissions.includes('*') || customPermissions.includes(requiredPermission)) {
      return true;
    }
  }

  const rolePerms = ROLE_PERMISSIONS[role] || [];
  return rolePerms.includes('*') || rolePerms.includes(requiredPermission);
}

