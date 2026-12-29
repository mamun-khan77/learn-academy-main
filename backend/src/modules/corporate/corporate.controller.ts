import { Request, Response, NextFunction } from 'express';
import { corporateService } from './corporate.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class CorporateController {
  // Public: Submit corporate lead
  public async createLead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await corporateService.createLead(req.body);
      sendSuccess(res, result, 'Corporate proposal request submitted successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Get all corporate leads
  public async getLeads(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { leads, pagination } = await corporateService.getLeads(req.query as any);
      sendSuccess(res, leads, 'Corporate leads retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Get single lead
  public async getLeadById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lead = await corporateService.getLeadById(req.params.id);
      sendSuccess(res, lead, 'Corporate lead retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Update lead status and follow-up notes
  public async updateLead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lead = await corporateService.updateLead(req.params.id, req.body);
      sendSuccess(res, lead, 'Corporate lead updated successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Delete lead
  public async deleteLead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await corporateService.deleteLead(req.params.id);
      sendSuccess(res, result, 'Corporate lead deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

export const corporateController = new CorporateController();

