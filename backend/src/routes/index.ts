import { Router } from 'express';
import { healthRoutes } from './health.route';
import { authRoutes } from '../modules/auth/auth.routes';
import { homeRoutes } from '../modules/home/home.routes';
import { courseRoutes } from '../modules/courses/courses.routes';
import { categoryRoutes } from '../modules/categories/categories.routes';
import { instructorRoutes } from '../modules/instructors/instructors.routes';
import { workshopRoutes } from '../modules/workshops/workshops.routes';
import { corporateRoutes } from '../modules/corporate/corporate.routes';
import { testimonialRoutes } from '../modules/testimonials/testimonials.routes';
import { enrollmentRoutes } from '../modules/enrollments/enrollments.routes';
import { paymentRoutes } from '../modules/payments/payments.routes';
import { adminRoutes } from '../modules/admin/admin.routes';

const router = Router();

// Health check endpoint
router.use('/health', healthRoutes);

// Homepage aggregator endpoint
router.use('/home', homeRoutes);

// Authentication & Profile endpoints
router.use('/auth', authRoutes);

// Courses, Batches & Lessons endpoints
router.use('/courses', courseRoutes);

// Categories endpoints
router.use('/categories', categoryRoutes);

// Instructors endpoints
router.use('/instructors', instructorRoutes);

// Workshops & Registrations endpoints
router.use('/workshops', workshopRoutes);

// Corporate Training Leads endpoints
router.use('/corporate-leads', corporateRoutes);

// Testimonials & Feedback endpoints
router.use('/testimonials', testimonialRoutes);

// Student Course Enrollments & Learning Progress
router.use('/enrollments', enrollmentRoutes);

// Payment Gateways & Transactions (bKash, Nagad, SSLCommerz, Bank Transfer)
router.use('/payments', paymentRoutes);

// Dedicated Admin Dashboard Analytics & Management endpoints
router.use('/admin', adminRoutes);

export const apiV1Routes = router;
