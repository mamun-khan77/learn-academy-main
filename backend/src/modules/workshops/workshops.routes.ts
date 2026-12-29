import { Router } from 'express';
import { Role } from '@prisma/client';
import { workshopsController } from './workshops.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate, optionalAuthenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { leadSubmissionLimiter } from '../../middlewares/rateLimiter';
import {
  createWorkshopSchema,
  registerWorkshopSchema,
  updateRegistrationStatusSchema,
  updateWorkshopSchema,
  workshopQuerySchema,
} from './workshops.validator';

const router = Router();

// Public: List workshops (sanitizes meeting links)
router.get(
  '/',
  optionalAuthenticate,
  validateRequest(workshopQuerySchema),
  workshopsController.getWorkshops
);

// Public: Get single workshop by ID or slug (sanitizes meeting links)
router.get('/:idOrSlug', optionalAuthenticate, workshopsController.getWorkshopByIdOrSlug);

// Public: Register for workshop (with rate limiter, transaction-safe)
router.post(
  '/:idOrSlug/register',
  leadSubmissionLimiter,
  optionalAuthenticate,
  validateRequest(registerWorkshopSchema),
  workshopsController.registerWorkshop
);

// Protected: Create workshop (Admin or Instructor)
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(createWorkshopSchema),
  workshopsController.createWorkshop
);

// Protected: Update workshop (Admin or Assigned Instructor)
router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(updateWorkshopSchema),
  workshopsController.updateWorkshop
);

// Protected: Delete or cancel workshop (Admin or Assigned Instructor)
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  workshopsController.deleteWorkshop
);

// Protected: View registrations for a workshop (Admin or Assigned Mentor)
router.get(
  '/:id/registrations',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  workshopsController.getWorkshopRegistrations
);

// Protected: Update registration status (Admin or Assigned Mentor)
router.patch(
  '/:id/registrations/:registrationId',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN, Role.INSTRUCTOR),
  validateRequest(updateRegistrationStatusSchema),
  workshopsController.updateRegistrationStatus
);

export const workshopRoutes = router;

