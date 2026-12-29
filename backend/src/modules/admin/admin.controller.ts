// ========================================================
// KhanAcademy Backend - Admin Dashboard Controller
// ========================================================

import { Request, Response, NextFunction } from 'express';
import { adminService } from './admin.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class AdminController {
  /**
   * GET /api/v1/admin/overview
   * Returns live aggregated platform KPI metrics, analytics trends, and recent records.
   */
  async getOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const recentLimit = req.query.limit ? Number(req.query.limit) : 5;
      const metrics = await adminService.getOverviewMetrics({ recentLimit });
      sendSuccess(res, metrics, 'Admin dashboard metrics retrieved successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }
}

export const adminController = new AdminController();

