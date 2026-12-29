// ========================================================
// KhanAcademy Backend - Admin System Settings Controller
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { Request, Response, NextFunction } from 'express';
import { adminSettingsService } from './settings.service';
import { auditService } from '../audit/audit.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class AdminSettingsController {
  async getAllSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const group = req.query.group as string | undefined;
      const settings = await adminSettingsService.getAllSettings(group);
      sendSuccess(res, settings, 'Site settings retrieved successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async getSettingByKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const setting = await adminSettingsService.getSettingByKey(req.params.key);
      sendSuccess(res, setting, 'Site setting retrieved successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async updateSetting(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const setting = await adminSettingsService.updateSetting(
        req.params.key,
        req.body.value,
        req.body.group,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, setting, 'Site setting updated successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await auditService.getAuditLogs(req.query as any);
      sendSuccess(res, result.logs, 'Audit logs retrieved successfully', HttpStatus.OK, result.pagination);
    } catch (err) {
      next(err);
    }
  }
}

export const adminSettingsController = new AdminSettingsController();

