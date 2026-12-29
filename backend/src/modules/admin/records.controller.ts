// ========================================================
// KhanAcademy Backend - Data Records Controller
// Data Records & Management Center
// ========================================================

import { Request, Response, NextFunction } from 'express';
import { adminRecordsService } from './records.service';
import { recordQuerySchema } from './records.validator';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class AdminRecordsController {
  async getDatabaseStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await adminRecordsService.getDatabaseStats();
      sendSuccess(res, stats, 'Database record telemetry retrieved successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async getRecords(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = recordQuerySchema.parse(req.query);
      const result = await adminRecordsService.getRecords(req.params.entity, query);
      sendSuccess(
        res,
        result.records,
        `Records for ${req.params.entity} retrieved successfully`,
        HttpStatus.OK,
        result.pagination
      );
    } catch (err) {
      next(err);
    }
  }

  async getRecordById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const record = await adminRecordsService.getRecordById(req.params.entity, req.params.id);
      sendSuccess(res, record, 'Record details retrieved successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async createRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const created = await adminRecordsService.createRecord(
        req.params.entity,
        req.body,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, created, 'Record created successfully in PostgreSQL', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  async updateRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await adminRecordsService.updateRecord(
        req.params.entity,
        req.params.id,
        req.body,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, updated, 'Record updated successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async deleteRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminRecordsService.deleteRecord(
        req.params.entity,
        req.params.id,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, result, result.message, HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async restoreRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restored = await adminRecordsService.restoreRecord(
        req.params.entity,
        req.params.id,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, restored, 'Record restored successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async exportCsv(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = recordQuerySchema.parse(req.query);
      const csv = await adminRecordsService.exportCsv(req.params.entity, query);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${req.params.entity}_export_${Date.now()}.csv"`
      );
      res.status(HttpStatus.OK).send(csv);
    } catch (err) {
      next(err);
    }
  }
}

export const adminRecordsController = new AdminRecordsController();

