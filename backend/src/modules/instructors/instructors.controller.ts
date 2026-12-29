import { Request, Response, NextFunction } from 'express';
import { instructorsService } from './instructors.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class InstructorsController {
  public async getInstructors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      const instructors = await instructorsService.getAllInstructors(includeInactive);
      sendSuccess(res, instructors, 'Instructors retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  public async getInstructorById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.getInstructorById(req.params.id);
      sendSuccess(res, instructor, 'Instructor details retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  public async createInstructor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.createInstructor(req.body);
      sendSuccess(res, instructor, 'Instructor profile created successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  public async updateInstructor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.updateInstructor(req.params.id, req.body);
      sendSuccess(res, instructor, 'Instructor profile updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public async deleteInstructor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await instructorsService.deleteInstructor(req.params.id);
      sendSuccess(res, null, result.message);
    } catch (err) {
      next(err);
    }
  }
}

export const instructorsController = new InstructorsController();

