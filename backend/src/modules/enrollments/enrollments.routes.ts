import { Router } from 'express';
import { Role } from '@prisma/client';
import { enrollmentsController } from './enrollments.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import {
  createEnrollmentSchema,
  enrollmentQuerySchema,
  markLessonProgressSchema,
  reassignBatchSchema,
  updateEnrollmentStatusSchema,
} from './enrollments.validator';

const router = Router();

// Student: List my enrolled courses
router.get(
  '/my-courses',
  authenticate,
  authorizeRoles(Role.STUDENT),
  validateRequest(enrollmentQuerySchema),
  enrollmentsController.getMyCourses
);

// Admin / Instructor: List all enrollments
router.get(
  '/admin/all',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(enrollmentQuerySchema),
  enrollmentsController.getAdminEnrollments
);

// Admin: Reassign student to different batch
router.patch(
  '/admin/:id/reassign-batch',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(reassignBatchSchema),
  enrollmentsController.reassignBatch
);

// Admin: Update enrollment status
router.patch(
  '/admin/:id/status',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(updateEnrollmentStatusSchema),
  enrollmentsController.updateEnrollmentStatus
);

// Student: Enroll in course
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.STUDENT),
  validateRequest(createEnrollmentSchema),
  enrollmentsController.enrollInCourse
);

// Student / Admin: Get single enrollment details & lessons
router.get('/:id', authenticate, enrollmentsController.getEnrollmentById);

// Student: Mark lesson complete / incomplete
router.post(
  '/:id/lessons/:lessonId/complete',
  authenticate,
  authorizeRoles(Role.STUDENT),
  validateRequest(markLessonProgressSchema),
  enrollmentsController.markLessonProgress
);

export const enrollmentRoutes = router;

