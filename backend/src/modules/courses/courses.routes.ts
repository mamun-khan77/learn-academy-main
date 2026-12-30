import { Router } from 'express';
import { Role } from '@prisma/client';
import { coursesController } from './courses.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles, requirePermission } from '../../middlewares/authorize';
import {
  courseQuerySchema,
  createCourseModuleSchema,
  createBatchSchema,
  createCourseSchema,
  createLessonSchema,
  createLessonMaterialSchema,
  updateCourseModuleSchema,
  updateBatchSchema,
  updateCourseSchema,
  updateLessonSchema,
} from './courses.validator';
import { uploadLessonMaterial } from '../../middlewares/uploadInstructorFiles';

const router = Router();

// Public Course Endpoints
router.get('/', validateRequest(courseQuerySchema), coursesController.getCourses);
router.get('/:slug', coursesController.getCourseBySlug);

// Management Course Endpoints (Admin & Instructors)
router.get(
  '/admin/manage',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.view'),
  coursesController.getManageCourses
);

router.get(
  '/:courseId/lessons/:lessonId/materials/:materialId/file',
  authenticate,
  coursesController.downloadLessonMaterial
);

router.post(
  '/',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.create'),
  validateRequest(createCourseSchema),
  coursesController.createCourse
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.update'),
  validateRequest(updateCourseSchema),
  coursesController.updateCourse
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.delete'),
  coursesController.deleteCourse
);

// Batch Endpoints
router.post(
  '/:courseId/batches',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.create'),
  validateRequest(createBatchSchema),
  coursesController.addBatch
);

router.patch(
  '/:courseId/batches/:batchId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.update'),
  validateRequest(updateBatchSchema),
  coursesController.updateBatch
);

router.delete(
  '/:courseId/batches/:batchId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.delete'),
  coursesController.deleteBatch
);

// Lesson Endpoints
router.post(
  '/:courseId/lessons',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.create'),
  validateRequest(createLessonSchema),
  coursesController.addLesson
);

router.patch(
  '/:courseId/lessons/:lessonId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.update'),
  validateRequest(updateLessonSchema),
  coursesController.updateLesson
);

router.delete(
  '/:courseId/lessons/:lessonId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.delete'),
  coursesController.deleteLesson
);

router.post(
  '/:courseId/modules',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.create'),
  validateRequest(createCourseModuleSchema),
  coursesController.createModule
);

router.patch(
  '/:courseId/modules/:moduleId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.update'),
  validateRequest(updateCourseModuleSchema),
  coursesController.updateModule
);

router.delete(
  '/:courseId/modules/:moduleId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.delete'),
  coursesController.deleteModule
);

router.post(
  '/:courseId/lessons/:lessonId/materials',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.update'),
  uploadLessonMaterial.single('file'),
  validateRequest(createLessonMaterialSchema),
  coursesController.uploadLessonMaterial
);

router.delete(
  '/:courseId/lessons/:lessonId/materials/:materialId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  requirePermission('course.delete'),
  coursesController.deleteLessonMaterial
);

export const courseRoutes = router;

