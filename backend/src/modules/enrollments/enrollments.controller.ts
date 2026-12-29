import { Request, Response, NextFunction } from 'express';
import { enrollmentsService } from './enrollments.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class EnrollmentsController {
  // Student: Enroll in course (free or paid)
  public async enrollInCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await enrollmentsService.enrollInCourse(req.body, req.user!);
      const status = result.isFree ? HttpStatus.CREATED : HttpStatus.ACCEPTED;
      sendSuccess(res, result, result.message, status);
    } catch (err) {
      next(err);
    }
  }

  // Student: Get my enrolled courses
  public async getMyCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { enrollments, pagination } = await enrollmentsService.getMyCourses(
        req.user!.id,
        req.query as any
      );
      sendSuccess(res, enrollments, 'Enrolled courses retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Student/Admin: Get single enrollment details & lessons
  public async getEnrollmentById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const enrollment = await enrollmentsService.getEnrollmentById(req.params.id, req.user!);
      sendSuccess(res, enrollment, 'Enrollment details retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Student: Mark lesson complete / incomplete
  public async markLessonProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const isCompleted = req.body.isCompleted !== undefined ? Boolean(req.body.isCompleted) : true;
      const result = await enrollmentsService.markLessonProgress(
        req.params.id,
        req.params.lessonId,
        isCompleted,
        req.user!
      );
      sendSuccess(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Admin / Instructor: List all enrollments
  public async getAdminEnrollments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { enrollments, pagination } = await enrollmentsService.getAdminEnrollments(
        req.query as any,
        req.user!
      );
      sendSuccess(res, enrollments, 'Admin enrollments retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Reassign student to a different batch
  public async reassignBatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await enrollmentsService.reassignBatch(req.params.id, req.body, req.user!);
      sendSuccess(res, result.enrollment, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Update enrollment status
  public async updateEnrollmentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await enrollmentsService.updateEnrollmentStatus(req.params.id, req.body, req.user!);
      sendSuccess(res, result.enrollment, result.message);
    } catch (err) {
      next(err);
    }
  }
}

export const enrollmentsController = new EnrollmentsController();

