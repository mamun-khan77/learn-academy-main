// ========================================================
// KhanAcademy Backend - Administrative Audit Trail Service
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';

export interface CreateAuditLogParams {
  userId?: string | null;
  userEmail?: string | null;
  userRole?: Role | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Record<string, any> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuditLogQueryParams {
  page?: number;
  limit?: number;
  action?: string;
  entity?: string;
  userId?: string;
  search?: string;
}

export class AuditService {
  /**
   * Safely records an immutable audit log entry in PostgreSQL.
   * Catches errors internally to prevent non-critical logging failures from aborting primary operations.
   */
  async logAction(params: CreateAuditLogParams) {
    try {
      let resolvedUserId: string | undefined = undefined;
      if (params.userId) {
        const userExists = await prisma.user.findUnique({
          where: { id: params.userId },
          select: { id: true },
        });
        if (userExists) {
          resolvedUserId = params.userId;
        }
      }

      const record = await prisma.auditLog.create({
        data: {
          userId: resolvedUserId,
          userEmail: params.userEmail || undefined,
          userRole: params.userRole || undefined,
          action: params.action,
          entity: params.entity,
          entityId: params.entityId || undefined,
          details: params.details || undefined,
          ipAddress: params.ipAddress || undefined,
          userAgent: params.userAgent ? params.userAgent.slice(0, 500) : undefined,
        },
      });
      return record;
    } catch (err) {
      logger.error('Failed to create audit log entry:', err);
      return null;
    }
  }

  /**
   * Queries paginated audit logs for administrators.
   */
  async getAuditLogs(query: AuditLogQueryParams = {}) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.action) {
      where.action = query.action;
    }

    if (query.entity) {
      where.entity = query.entity;
    }

    if (query.userId) {
      where.userId = query.userId;
    }

    if (query.search) {
      where.OR = [
        { userEmail: { contains: query.search, mode: 'insensitive' } },
        { entityId: { contains: query.search, mode: 'insensitive' } },
        { action: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}

export const auditService = new AuditService();

