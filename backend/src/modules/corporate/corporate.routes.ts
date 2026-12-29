import { Router } from 'express';
import { Role } from '@prisma/client';
import { corporateController } from './corporate.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { leadSubmissionLimiter } from '../../middlewares/rateLimiter';
import {
  corporateQuerySchema,
  createCorporateLeadSchema,
  updateCorporateLeadSchema,
} from './corporate.validator';

const router = Router();

// Public: Submit corporate inquiry (Rate limited)
router.post(
  '/',
  leadSubmissionLimiter,
  validateRequest(createCorporateLeadSchema),
  corporateController.createLead
);

// Protected: Admin only lead management
router.get(
  '/',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(corporateQuerySchema),
  corporateController.getLeads
);

router.get(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  corporateController.getLeadById
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(updateCorporateLeadSchema),
  corporateController.updateLead
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  corporateController.deleteLead
);

export const corporateRoutes = router;

