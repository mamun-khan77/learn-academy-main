import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { instructorsService } from './instructors.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';
import { hasValidFileSignature } from '../../middlewares/uploadInstructorFiles';
import { BadRequestError } from '../../errors/AppError';
import { InstructorApprovalStatus } from '@prisma/client';

export class InstructorsController {
  public async getInstructors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructors = await instructorsService.getAllInstructors();
      sendSuccess(res, instructors, 'Instructors retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  public async apply(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.apply(req.body);
      sendSuccess(
        res,
        instructor,
        'Instructor application submitted. You can sign in after an administrator approves it.',
        HttpStatus.CREATED
      );
    } catch (err) {
      next(err);
    }
  }

  public async uploadPhoto(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) throw new BadRequestError('Select an image file to upload.');
      if (!hasValidFileSignature(req.file.path, 'image')) {
        fs.unlinkSync(req.file.path);
        throw new BadRequestError('The uploaded image file is invalid.');
      }
      const photoUrl = `${req.protocol}://${req.get('host')}/uploads/instructor-photos/${req.file.filename}`;
      sendSuccess(res, { photoUrl }, 'Profile photo uploaded successfully.', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  public async getManagedInstructors(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructors = await instructorsService.getManagedInstructors();
      sendSuccess(res, instructors, 'Instructor management records retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async createManagedInstructor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.createManagedInstructor(req.body);
      sendSuccess(res, instructor, 'Instructor account created successfully.', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  public async review(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.review(
        req.params.id,
        req.body.approvalStatus as InstructorApprovalStatus,
        req.body.reviewNotes
      );
      sendSuccess(res, instructor, `Instructor ${req.body.approvalStatus.toLowerCase()} successfully.`);
    } catch (err) {
      next(err);
    }
  }

  public async setActive(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.setActive(req.params.id, req.body.isActive);
      sendSuccess(res, instructor, `Instructor ${req.body.isActive ? 'activated' : 'deactivated'} successfully.`);
    } catch (err) {
      next(err);
    }
  }

  public async setPermissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructor = await instructorsService.setPermissions(req.params.id, req.body.permissions);
      sendSuccess(res, instructor, 'Instructor permissions updated successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dashboard = await instructorsService.getDashboard(req.user!.id);
      sendSuccess(res, dashboard, 'Instructor dashboard retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async getStudents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const students = await instructorsService.getStudents(req.user!.id);
      sendSuccess(res, students, 'Enrolled students retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async updateOwnProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await instructorsService.updateOwnProfile(req.user!.id, req.body);
      sendSuccess(res, profile, 'Instructor profile updated successfully.');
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

