// ========================================================
// KhanAcademy Backend - Data Records Validation Schemas
// Data Records & Management Center
// ========================================================

import { z } from 'zod';
import {
  Role,
  UserStatus,
  CourseType,
  CourseDifficulty,
  CourseStatus,
  BatchStatus,
  EnrollmentStatus,
  PaymentStatus,
  WorkshopType,
  WorkshopStatus,
  CorporateLeadStatus,
} from '@prisma/client';

export const SUPPORTED_ENTITIES = [
  'users',
  'instructors',
  'courses',
  'batches',
  'enrollments',
  'payments',
  'workshops',
  'testimonials',
  'leads',
  'categories',
] as const;

export type SupportedEntity = (typeof SUPPORTED_ENTITIES)[number];

export const recordQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  includeDeleted: z.coerce.boolean().default(false),
  role: z.string().optional(),
  courseId: z.string().optional(),
  categoryId: z.string().optional(),
  instructorId: z.string().optional(),
});

export type RecordQueryInput = z.infer<typeof recordQuerySchema>;

// --- Entity Specific Schemas ---

export const createUserRecordSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional().nullable(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.nativeEnum(Role).default(Role.STUDENT),
  status: z.nativeEnum(UserStatus).default(UserStatus.ACTIVE),
  profileImage: z.string().url().optional().nullable(),
});

export const updateUserRecordSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional().nullable(),
  role: z.nativeEnum(Role).optional(),
  status: z.nativeEnum(UserStatus).optional(),
  profileImage: z.string().optional().nullable(),
});

export const createInstructorRecordSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  nameBn: z.string().optional().nullable(),
  designation: z.string().min(2, 'Designation is required'),
  designationBn: z.string().optional().nullable(),
  biography: z.string().min(10, 'Biography must be at least 10 characters'),
  biographyBn: z.string().optional().nullable(),
  profileImage: z.string().optional().nullable(),
  experience: z.string().optional().nullable(),
  expertise: z.array(z.string()).default([]),
  userId: z.string().uuid().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateInstructorRecordSchema = createInstructorRecordSchema.partial();

export const createCourseRecordSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  titleBn: z.string().optional().nullable(),
  slug: z.string().min(3).optional(),
  subtitle: z.string().optional().nullable(),
  subtitleBn: z.string().optional().nullable(),
  description: z.string().min(10, 'Description is required'),
  descriptionBn: z.string().optional().nullable(),
  thumbnail: z.string().optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  instructorId: z.string().uuid().optional().nullable(),
  courseType: z.nativeEnum(CourseType).default(CourseType.LIVE),
  difficulty: z.nativeEnum(CourseDifficulty).default(CourseDifficulty.BEGINNER),
  language: z.string().default('bn'),
  duration: z.coerce.number().int().nonnegative().default(0),
  price: z.coerce.number().nonnegative().default(0),
  discountPrice: z.coerce.number().nonnegative().optional().nullable(),
  status: z.nativeEnum(CourseStatus).default(CourseStatus.DRAFT),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isCrashCourse: z.boolean().default(false),
});

export const updateCourseRecordSchema = createCourseRecordSchema.partial();

export const createBatchRecordSchema = z.object({
  courseId: z.string().uuid('Valid course ID is required'),
  batchNumber: z.coerce.number().int().positive('Batch number must be positive'),
  batchName: z.string().optional().nullable(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  classSchedule: z.string().optional().nullable(),
  classTime: z.string().optional().nullable(),
  totalSeats: z.coerce.number().int().positive().default(50),
  status: z.nativeEnum(BatchStatus).default(BatchStatus.UPCOMING),
});

export const updateBatchRecordSchema = createBatchRecordSchema.partial();

export const createEnrollmentRecordSchema = z.object({
  studentId: z.string().uuid('Valid student ID is required'),
  courseId: z.string().uuid('Valid course ID is required'),
  batchId: z.string().uuid().optional().nullable(),
  enrollmentStatus: z.nativeEnum(EnrollmentStatus).default(EnrollmentStatus.PENDING),
  paymentStatus: z.nativeEnum(PaymentStatus).default(PaymentStatus.PENDING),
  progress: z.coerce.number().min(0).max(100).default(0),
});

export const updateEnrollmentRecordSchema = z.object({
  batchId: z.string().uuid().optional().nullable(),
  enrollmentStatus: z.nativeEnum(EnrollmentStatus).optional(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  progress: z.coerce.number().min(0).max(100).optional(),
  certificateIssued: z.boolean().optional(),
});

export const updatePaymentRecordSchema = z.object({
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  bankName: z.string().optional().nullable(),
  bankBranch: z.string().optional().nullable(),
  accountNumber: z.string().optional().nullable(),
  adminNotes: z.string().optional().nullable(),
});

export const createWorkshopRecordSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  titleBn: z.string().optional().nullable(),
  slug: z.string().min(3).optional(),
  description: z.string().min(10, 'Description is required'),
  descriptionBn: z.string().optional().nullable(),
  thumbnail: z.string().optional().nullable(),
  mentorId: z.string().uuid().optional().nullable(),
  date: z.string().datetime('Valid ISO date required'),
  startTime: z.string().optional().nullable(),
  duration: z.coerce.number().int().positive().default(60),
  workshopType: z.nativeEnum(WorkshopType).default(WorkshopType.LIVE),
  meetingLink: z.string().optional().nullable(),
  registrationLimit: z.coerce.number().int().positive().default(100),
  status: z.nativeEnum(WorkshopStatus).default(WorkshopStatus.UPCOMING),
  isFree: z.boolean().default(true),
  isLive: z.boolean().default(false),
});

export const updateWorkshopRecordSchema = createWorkshopRecordSchema.partial();

export const createTestimonialRecordSchema = z.object({
  studentName: z.string().min(2, 'Student name is required'),
  designation: z.string().min(2, 'Designation is required'),
  designationBn: z.string().optional().nullable(),
  testimonial: z.string().min(10, 'Testimonial text is required'),
  testimonialBn: z.string().optional().nullable(),
  profileImage: z.string().optional().nullable(),
  courseId: z.string().uuid().optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isApproved: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const updateTestimonialRecordSchema = createTestimonialRecordSchema.partial();

export const createCorporateLeadRecordSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(6, 'Phone is required'),
  email: z.string().email().optional().nullable(),
  companyName: z.string().optional().nullable(),
  teamSize: z.coerce.number().int().positive().optional().nullable(),
  requirements: z.string().optional().nullable(),
  courseId: z.string().uuid().optional().nullable(),
  workshopId: z.string().uuid().optional().nullable(),
  status: z.nativeEnum(CorporateLeadStatus).default(CorporateLeadStatus.NEW),
  notes: z.string().optional().nullable(),
});

export const updateCorporateLeadRecordSchema = createCorporateLeadRecordSchema.partial();

export const createCategoryRecordSchema = z.object({
  name: z.string().min(2, 'Category name is required'),
  nameBn: z.string().optional().nullable(),
  slug: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  icon: z.string().default('BookOpen'),
  image: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateCategoryRecordSchema = createCategoryRecordSchema.partial();

