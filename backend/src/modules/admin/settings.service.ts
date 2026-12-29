// ========================================================
// KhanAcademy Backend - Admin System Settings Service (CMS)
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { prisma } from '../../config/database';
import { NotFoundError } from '../../errors/AppError';
import { AuthUser } from '../../types/express';
import { auditService } from '../audit/audit.service';

export class AdminSettingsService {
  /**
   * Retrieves all dynamic site settings, optionally filtered by group.
   */
  async getAllSettings(group?: string) {
    const where: any = {};
    if (group) {
      where.group = group;
    }

    const settings = await prisma.siteSetting.findMany({
      where,
      orderBy: { key: 'asc' },
    });

    return settings;
  }

  /**
   * Retrieves single site setting by unique key.
   */
  async getSettingByKey(key: string) {
    const setting = await prisma.siteSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundError(`Setting '${key}' not found.`);
    }

    return setting;
  }

  /**
   * Updates or creates a dynamic site setting and generates an audit log.
   */
  async updateSetting(
    key: string,
    value: any,
    group?: string,
    actor?: AuthUser,
    ipAddress?: string,
    userAgent?: string
  ) {
    const existing = await prisma.siteSetting.findUnique({ where: { key } });

    const setting = await prisma.siteSetting.upsert({
      where: { key },
      update: {
        value,
        ...(group && { group }),
      },
      create: {
        key,
        value,
        group: group || 'general',
      },
    });

    await auditService.logAction({
      userId: actor?.id,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: existing ? 'UPDATE' : 'CREATE',
      entity: 'SiteSetting',
      entityId: key,
      details: {
        key,
        previousValue: existing?.value || null,
        newValue: value,
      },
      ipAddress,
      userAgent,
    });

    return setting;
  }
}

export const adminSettingsService = new AdminSettingsService();

