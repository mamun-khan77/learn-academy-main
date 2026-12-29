import { Router } from 'express';
import { authController } from './auth.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authLimiter } from '../../middlewares/rateLimiter';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from './auth.validator';

const router = Router();

// Public Authentication Endpoints (Rate Limited)
router.post(
  '/register',
  authLimiter,
  validateRequest(registerSchema),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validateRequest(loginSchema),
  authController.studentLogin
);

router.post(
  '/admin-login',
  authLimiter,
  validateRequest(loginSchema),
  authController.adminLogin
);

router.post(
  '/instructor-login',
  authLimiter,
  validateRequest(loginSchema),
  authController.instructorLogin
);

router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

router.post(
  '/forgot-password',
  authLimiter,
  validateRequest(forgotPasswordSchema),
  authController.forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  validateRequest(resetPasswordSchema),
  authController.resetPassword
);

// Protected Authentication Endpoints
router.get('/me', authenticate, authController.getMe);

router.patch(
  '/profile',
  authenticate,
  validateRequest(updateProfileSchema),
  authController.updateProfile
);

router.post(
  '/change-password',
  authenticate,
  validateRequest(changePasswordSchema),
  authController.changePassword
);

export const authRoutes = router;

