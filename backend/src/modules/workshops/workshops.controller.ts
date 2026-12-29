import { Request, Response, NextFunction } from 'express';
import { workshopsService } from './workshops.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class WorkshopsController {
  // Public / Paginated list
  public async getWorkshops(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { workshops, pagination } = await workshopsService.getWorkshops(req.query as any, req.user);
      sendSuccess(res, workshops, 'Workshops retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Single workshop by id or slug
  public async getWorkshopByIdOrSlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workshop = await workshopsService.getWorkshopByIdOrSlug(req.params.idOrSlug, req.user);
      sendSuccess(res, workshop, 'Workshop retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Create workshop (Admin or Instructor)
  public async createWorkshop(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workshop = await workshopsService.createWorkshop(req.body, req.user!);
      sendSuccess(res, workshop, 'Workshop created successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // Update workshop (Admin or Instructor)
  public async updateWorkshop(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workshop = await workshopsService.updateWorkshop(req.params.id, req.body, req.user!);
      sendSuccess(res, workshop, 'Workshop updated successfully');
    } catch (err) {
      next(err);
    }
  }

  // Delete / cancel workshop (Admin or Instructor)
  public async deleteWorkshop(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await workshopsService.deleteWorkshop(req.params.id, req.user!);
      sendSuccess(res, result, 'Workshop operation completed successfully');
    } catch (err) {
      next(err);
    }
  }

  // Register for workshop (Public)
  public async registerWorkshop(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await workshopsService.registerWorkshop(req.params.idOrSlug, req.body, req.user);
      sendSuccess(res, result, 'Registration confirmed successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // Get workshop registrations (Admin or Assigned Mentor)
  public async getWorkshopRegistrations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await workshopsService.getWorkshopRegistrations(req.params.id, req.user!);
      sendSuccess(res, data, 'Workshop registrations retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Update registration status (Admin or Assigned Mentor)
  public async updateRegistrationStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await workshopsService.updateRegistrationStatus(
        req.params.id,
        req.params.registrationId,
        req.body,
        req.user!
      );
      sendSuccess(res, result, 'Registration status updated successfully');
    } catch (err) {
      next(err);
    }
  }
}

export const workshopsController = new WorkshopsController();

