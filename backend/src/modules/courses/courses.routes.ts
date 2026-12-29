import { Router } from 'express';
import { Role } from '@prisma/client';
import { coursesController } from './courses.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import {
  courseQuerySchema,
  createBatchSchema,
  createCourseSchema,
  createLessonSchema,
  updateBatchSchema,
  updateCourseSchema,
  updateLessonSchema,
} from './courses.validator';

const router = Router();

// Public Course Endpoints
router.get('/', validateRequest(courseQuerySchema), coursesController.getCourses);
router.get('/:slug', coursesController.getCourseBySlug);

// Management Course Endpoints (Admin & Instructors)
router.get(
  '/admin/manage',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  coursesController.getManageCourses
);

router.post(
  '/',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(createCourseSchema),
  coursesController.createCourse
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(updateCourseSchema),
  coursesController.updateCourse
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  coursesController.deleteCourse
);

// Batch Endpoints
router.post(
  '/:courseId/batches',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(createBatchSchema),
  coursesController.addBatch
);

router.patch(
  '/:courseId/batches/:batchId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(updateBatchSchema),
  coursesController.updateBatch
);

router.delete(
  '/:courseId/batches/:batchId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  coursesController.deleteBatch
);

// Lesson Endpoints
router.post(
  '/:courseId/lessons',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(createLessonSchema),
  coursesController.addLesson
);

router.patch(
  '/:courseId/lessons/:lessonId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(updateLessonSchema),
  coursesController.updateLesson
);

router.delete(
  '/:courseId/lessons/:lessonId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  coursesController.deleteLesson
);

export const courseRoutes = router;

