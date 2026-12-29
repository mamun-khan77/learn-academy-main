// ========================================================
// KhanAcademy Backend - Admin Users Service
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { Role, UserStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { BadRequestError, NotFoundError } from '../../errors/AppError';
import { AuthUser } from '../../types/express';
import { auditService } from '../audit/audit.service';

export interface UserFilterOptions {
  page?: number | string;
  limit?: number | string;
  search?: string;
  role?: Role;
  status?: UserStatus;
  includeDeleted?: boolean | string;
}

export class AdminUsersService {
  /**
   * Retrieves paginated, searchable, and filtered users list.
   * Strictly excludes password hashes and secret tokens.
   */
  async getUsers(query: UserFilterOptions = {}) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const where: any = {};

    // Soft delete filter
    const includeDeleted = query.includeDeleted === true || query.includeDeleted === 'true';
    if (!includeDeleted) {
      where.deletedAt = null;
    }

    if (query.role) {
      where.role = query.role;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          profileImage: true,
          role: true,
          status: true,
          emailVerified: true,
          deletedAt: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              enrollments: true,
              payments: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Retrieves full profile of a single user by ID with relational summaries.
   */
  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        profileImage: true,
        role: true,
        status: true,
        emailVerified: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
        enrollments: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            enrollmentStatus: true,
            paymentStatus: true,
            progress: true,
            course: {
              select: {
                id: true,
                title: true,
                slug: true,
              },
            },
          },
        },
        payments: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            amount: true,
            currency: true,
            paymentMethod: true,
            paymentStatus: true,
            transactionId: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User not found.');
    }

    return user;
  }

  /**
   * Updates user account status (ACTIVE, INACTIVE, SUSPENDED).
   * Generates immutable audit trail.
   */
  async updateUserStatus(id: string, newStatus: UserStatus, actor?: AuthUser, ipAddress?: string, userAgent?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    // Protection: Prevent suspending the last remaining Super Admin
    if (user.role === Role.SUPER_ADMIN && newStatus !== UserStatus.ACTIVE) {
      const activeSuperAdmins = await prisma.user.count({
        where: { role: Role.SUPER_ADMIN, status: UserStatus.ACTIVE, deletedAt: null },
      });
      if (activeSuperAdmins <= 1) {
        throw new BadRequestError('Cannot deactivate or suspend the only active Super Administrator.');
      }
    }

    const previousStatus = user.status;
    const updated = await prisma.user.update({
      where: { id },
      data: { status: newStatus },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        updatedAt: true,
      },
    });

    await auditService.logAction({
      userId: actor?.id,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'STATUS_CHANGE',
      entity: 'User',
      entityId: id,
      details: { previousStatus, newStatus, targetEmail: user.email },
      ipAddress,
      userAgent,
    });

    return updated;
  }

  /**
   * Updates user role (RBAC privilege modification).
   * Generates immutable audit trail.
   */
  async updateUserRole(id: string, newRole: Role, actor?: AuthUser, ipAddress?: string, userAgent?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    // Protection: Prevent demoting the last remaining Super Admin
    if (user.role === Role.SUPER_ADMIN && newRole !== Role.SUPER_ADMIN) {
      const superAdminCount = await prisma.user.count({
        where: { role: Role.SUPER_ADMIN, deletedAt: null },
      });
      if (superAdminCount <= 1) {
        throw new BadRequestError('Cannot demote the only remaining Super Administrator.');
      }
    }

    const previousRole = user.role;
    const updated = await prisma.user.update({
      where: { id },
      data: { role: newRole },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        updatedAt: true,
      },
    });

    await auditService.logAction({
      userId: actor?.id,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'ROLE_CHANGE',
      entity: 'User',
      entityId: id,
      details: { previousRole, newRole, targetEmail: user.email },
      ipAddress,
      userAgent,
    });

    return updated;
  }

  /**
   * Soft-deletes a user account.
   * Sets deletedAt = now(), status = INACTIVE.
   * Generates immutable audit trail.
   */
  async softDeleteUser(id: string, actor?: AuthUser, ipAddress?: string, userAgent?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    // Protection: Prevent deleting the last Super Admin
    if (user.role === Role.SUPER_ADMIN) {
      const superAdminCount = await prisma.user.count({
        where: { role: Role.SUPER_ADMIN, deletedAt: null },
      });
      if (superAdminCount <= 1) {
        throw new BadRequestError('Cannot delete the only remaining Super Administrator.');
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: UserStatus.INACTIVE,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        deletedAt: true,
      },
    });

    await auditService.logAction({
      userId: actor?.id,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'DELETE',
      entity: 'User',
      entityId: id,
      details: { targetEmail: user.email, role: user.role },
      ipAddress,
      userAgent,
    });

    return updated;
  }

  /**
   * Restores a soft-deleted user account.
   */
  async restoreUser(id: string, actor?: AuthUser, ipAddress?: string, userAgent?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        deletedAt: null,
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        deletedAt: true,
      },
    });

    await auditService.logAction({
      userId: actor?.id,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'RESTORE',
      entity: 'User',
      entityId: id,
      details: { targetEmail: user.email },
      ipAddress,
      userAgent,
    });

    return updated;
  }
}

export const adminUsersService = new AdminUsersService();

