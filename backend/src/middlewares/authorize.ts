import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import { AuthUser } from '../types/express';
import { Permission, hasPermission } from '../constants/permissions';

/**
 * Middleware to restrict access to specific roles.
 * Example: router.use(authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN));
 */
export function authorizeRoles(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Forbidden: You do not have the required permissions (${allowedRoles.join(', ')}). Your role is: ${req.user.role}`
        )
      );
    }

    next();
  };
}

/**
 * Granular Role-Based Access Control (RBAC) middleware.
 * Verifies that the authenticated user possesses at least one of the specified permissions.
 * SUPER_ADMIN possesses wildcard '*' and bypasses individual barriers.
 * Example: router.post('/courses', requirePermission('course.create'), ...);
 */
export function requirePermission(...permissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    // Super Admin holds universal bypass
    if (req.user.role === Role.SUPER_ADMIN) {
      return next();
    }

    const isPermitted = permissions.some((permission) =>
      hasPermission(req.user!.role, permission, req.user!.customPermissions)
    );

    if (!isPermitted) {
      return next(
        new ForbiddenError(
          `Forbidden: Access requires permission [${permissions.join(', ')}]. Your current role (${req.user.role}) is unauthorized.`
        )
      );
    }

    next();
  };
}

/**
 * Resource-level authorization helper.
 * Allows access if the user is the resource owner OR is an ADMIN / SUPER_ADMIN.
 */
export function isResourceOwnerOrAdmin(resourceOwnerId: string, user?: AuthUser): boolean {
  if (!user) return false;
  if (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) return true;
  return user.id === resourceOwnerId;
}

/**
 * Instructor authorization helper.
 * Allows access if user is assigned instructor for the course OR is an ADMIN / SUPER_ADMIN.
 */
export function isAssignedInstructorOrAdmin(assignedInstructorUserId: string | null | undefined, user?: AuthUser): boolean {
  if (!user) return false;
  if (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) return true;
  if (user.role === Role.INSTRUCTOR && assignedInstructorUserId === user.id) return true;
  return false;
}

