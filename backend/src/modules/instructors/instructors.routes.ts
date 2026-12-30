import { Router } from 'express';
import { Role } from '@prisma/client';
import { instructorsController } from './instructors.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { authLimiter } from '../../middlewares/rateLimiter';
import { uploadInstructorPhoto } from '../../middlewares/uploadInstructorFiles';
import {
  createInstructorSchema,
  adminCreateInstructorSchema,
  instructorApplicationSchema,
  instructorPermissionsSchema,
  instructorStatusSchema,
  reviewInstructorSchema,
  updateInstructorProfileSchema,
  updateInstructorSchema,
} from './instructors.validator';

const router = Router();

// Public Instructor Endpoints
router.get('/', instructorsController.getInstructors);
router.post(
  '/applications/photo',
  authLimiter,
  uploadInstructorPhoto.single('file'),
  instructorsController.uploadPhoto
);
router.post(
  '/applications',
  authLimiter,
  validateRequest(instructorApplicationSchema),
  instructorsController.apply
);

// Instructor Self-Service Endpoints
router.get(
  '/me/dashboard',
  authenticate,
  authorizeRoles(Role.INSTRUCTOR),
  instructorsController.getDashboard
);
router.get(
  '/me/students',
  authenticate,
  authorizeRoles(Role.INSTRUCTOR),
  instructorsController.getStudents
);
router.patch(
  '/me/profile',
  authenticate,
  authorizeRoles(Role.INSTRUCTOR),
  validateRequest(updateInstructorProfileSchema),
  instructorsController.updateOwnProfile
);
router.post(
  '/me/photo',
  authenticate,
  authorizeRoles(Role.INSTRUCTOR),
  uploadInstructorPhoto.single('file'),
  instructorsController.uploadPhoto
);

// Admin Instructor Management
router.get(
  '/manage',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  instructorsController.getManagedInstructors
);
router.post(
  '/manage',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(adminCreateInstructorSchema),
  instructorsController.createManagedInstructor
);
router.patch(
  '/:id/review',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(reviewInstructorSchema),
  instructorsController.review
);
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(instructorStatusSchema),
  instructorsController.setActive
);
router.patch(
  '/:id/permissions',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(instructorPermissionsSchema),
  instructorsController.setPermissions
);

// Admin profile CRUD
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(createInstructorSchema),
  instructorsController.createInstructor
);
router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(updateInstructorSchema),
  instructorsController.updateInstructor
);
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  instructorsController.deleteInstructor
);

router.get('/:id', instructorsController.getInstructorById);

export const instructorRoutes = router;

