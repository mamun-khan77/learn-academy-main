// ========================================================
// KhanAcademy Frontend - Permission Guard Component
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import React from 'react';
import { AdminPermission, usePermission } from '@/hooks/usePermission';

export interface PermissionGuardProps {
  permission: AdminPermission | AdminPermission[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGuard({
  permission,
  fallback = null,
  children,
}: PermissionGuardProps) {
  const { hasPermission } = usePermission();

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

