import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { coursesService } from './courses.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';
import {
  hasValidFileSignature,
  LESSON_MATERIALS_DIR,
} from '../../middlewares/uploadInstructorFiles';
import { BadRequestError } from '../../errors/AppError';

export class CoursesController {
  // Public course list
  public async getCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courses, pagination } = await coursesService.getCourses(req.query as any, true);
      sendSuccess(res, courses, 'Courses retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Admin/Instructor course management list (can see draft/unpublished)
  public async getManageCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courses, pagination } = await coursesService.getCourses(req.query as any, false, req.user);
      sendSuccess(res, courses, 'Management courses retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Single course by slug
  public async getCourseBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const isPublic = !req.user || req.user.role === 'STUDENT';
      const course = await coursesService.getCourseBySlug(req.params.slug, isPublic);
      sendSuccess(res, course, 'Course details retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Create course
  public async createCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const course = await coursesService.createCourse(req.body, req.user!);
      sendSuccess(res, course, 'Course created successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // Update course
  public async updateCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const course = await coursesService.updateCourse(req.params.id, req.body, req.user!);
      sendSuccess(res, course, 'Course updated successfully');
    } catch (err) {
      next(err);
    }
  }

  // Delete course
  public async deleteCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await coursesService.deleteCourse(req.params.id, req.user!);
      sendSuccess(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Batches
  public async addBatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const batch = await coursesService.addBatch(req.params.courseId, req.body, req.user!);
      sendSuccess(res, batch, 'Batch added successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  public async updateBatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const batch = await coursesService.updateBatch(
        req.params.courseId,
        req.params.batchId,
        req.body,
        req.user!
      );
      sendSuccess(res, batch, 'Batch updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public async deleteBatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await coursesService.deleteBatch(
        req.params.courseId,
        req.params.batchId,
        req.user!
      );
      sendSuccess(res, null, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Lessons
  public async addLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lesson = await coursesService.addLesson(req.params.courseId, req.body, req.user!);
      sendSuccess(res, lesson, 'Lesson added successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  public async updateLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lesson = await coursesService.updateLesson(
        req.params.courseId,
        req.params.lessonId,
        req.body,
        req.user!
      );
      sendSuccess(res, lesson, 'Lesson updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public async deleteLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await coursesService.deleteLesson(
        req.params.courseId,
        req.params.lessonId,
        req.user!
      );
      sendSuccess(res, null, result.message);
    } catch (err) {
      next(err);
    }
  }

  public async createModule(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const module = await coursesService.createModule(req.params.courseId, req.body, req.user!);
        sendSuccess(res, module, 'Course module created successfully.', HttpStatus.CREATED);
      } catch (err) {
        next(err);
      }
    }

    public async updateModule(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const module = await coursesService.updateModule(
          req.params.courseId,
          req.params.moduleId,
          req.body,
          req.user!
        );
        sendSuccess(res, module, 'Course module updated successfully.');
      } catch (err) {
        next(err);
      }
    }

    public async deleteModule(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const result = await coursesService.deleteModule(
          req.params.courseId,
          req.params.moduleId,
          req.user!
        );
        sendSuccess(res, null, result.message);
      } catch (err) {
        next(err);
      }
    }

    public async uploadLessonMaterial(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        if (!req.file) throw new BadRequestError('Select a PDF learning material to upload.');
        if (!hasValidFileSignature(req.file.path, 'pdf')) {
          fs.unlinkSync(req.file.path);
          throw new BadRequestError('The uploaded learning material is not a valid PDF.');
        }

        try {
          const material = await coursesService.createLessonMaterial(
            req.params.courseId,
            req.params.lessonId,
            {
              title: String(req.body.title ?? req.file.originalname),
              mediaType: 'application/pdf',
            },
            req.file.filename,
            req.user!
          );
          sendSuccess(
            res,
            {
              ...material,
              downloadUrl: `/api/v1/courses/${req.params.courseId}/lessons/${req.params.lessonId}/materials/${material.id}/file`,
            },
            'Learning material uploaded successfully.',
            HttpStatus.CREATED
          );
        } catch (err) {
          fs.unlinkSync(req.file.path);
          throw err;
        }
      } catch (err) {
        next(err);
      }
    }

    public async deleteLessonMaterial(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const result = await coursesService.deleteLessonMaterial(
          req.params.courseId,
          req.params.lessonId,
          req.params.materialId,
          req.user!
        );
        sendSuccess(res, null, result.message);
      } catch (err) {
        next(err);
      }
    }

    public async downloadLessonMaterial(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const material = await coursesService.getLessonMaterialFile(
          req.params.courseId,
          req.params.lessonId,
          req.params.materialId,
          req.user!
        );
        const filePath = path.resolve(LESSON_MATERIALS_DIR, path.basename(material.fileUrl));
        if (!fs.existsSync(filePath)) throw new BadRequestError('The learning material file is unavailable.');
        res.download(filePath, `${material.title}.pdf`, (err) => {
          if (err) next(err);
        });
      } catch (err) {
        next(err);
      }
    }
  }
}

export const coursesController = new CoursesController();

