import { Router } from 'express';
import { Role } from '@prisma/client';
import { testimonialsController } from './testimonials.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { leadSubmissionLimiter } from '../../middlewares/rateLimiter';
import {
  createTestimonialSchema,
  testimonialQuerySchema,
  updateTestimonialSchema,
} from './testimonials.validator';

const router = Router();

// Public: Get approved testimonials
router.get(
  '/',
  validateRequest(testimonialQuerySchema),
  testimonialsController.getApprovedTestimonials
);

// Public / Student: Submit testimonial (Rate limited, forced isApproved = false)
router.post(
  '/',
  leadSubmissionLimiter,
  validateRequest(createTestimonialSchema),
  testimonialsController.submitTestimonial
);

// Protected: Admin list all testimonials (including unapproved)
router.get(
  '/admin/all',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(testimonialQuerySchema),
  testimonialsController.getAllTestimonialsAdmin
);

// Protected: Admin approve testimonial
router.patch(
  '/:id/approve',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  testimonialsController.approveTestimonial
);

// Protected: Admin reject/unapprove testimonial
router.patch(
  '/:id/reject',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  testimonialsController.rejectTestimonial
);

// Protected: Admin toggle feature
router.patch(
  '/:id/feature',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  testimonialsController.toggleFeature
);

// Protected: Admin edit testimonial
router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(updateTestimonialSchema),
  testimonialsController.updateTestimonial
);

// Protected: Admin delete testimonial
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  testimonialsController.deleteTestimonial
);

export const testimonialRoutes = router;

