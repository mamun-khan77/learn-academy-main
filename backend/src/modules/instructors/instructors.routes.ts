import { Router } from 'express';
import { Role } from '@prisma/client';
import { instructorsController } from './instructors.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { createInstructorSchema, updateInstructorSchema } from './instructors.validator';

const router = Router();

// Public Instructor Endpoints
router.get('/', instructorsController.getInstructors);
router.get('/:id', instructorsController.getInstructorById);

// Admin Instructor Endpoints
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

export const instructorRoutes = router;

