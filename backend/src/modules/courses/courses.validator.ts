import { z } from 'zod';
import { CourseDifficulty, CourseType, CourseStatus } from '@prisma/client';

export const courseQuerySchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().optional(),
  difficulty: z.nativeEnum(CourseDifficulty).optional(),
  courseType: z.nativeEnum(CourseType).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  instructorId: z.string().optional(),
  isFeatured: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  isPopular: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  sortBy: z.enum(['newest', 'popular', 'rating', 'price_low', 'price_high']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  titleBn: z.string().trim().optional(),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be URL-safe (lowercase letters, numbers, hyphens)'),
  subtitle: z.string().trim().optional(),
  subtitleBn: z.string().trim().optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  descriptionBn: z.string().trim().optional(),
  thumbnail: z.string().url('Invalid thumbnail URL').optional(),
  categoryId: z.string().uuid('Invalid category ID').optional().nullable(),
  instructorId: z.string().uuid('Invalid instructor ID').optional().nullable(),
  courseType: z.nativeEnum(CourseType).default(CourseType.LIVE),
  difficulty: z.nativeEnum(CourseDifficulty).default(CourseDifficulty.BEGINNER),
  language: z.string().default('bn'),
  duration: z.coerce.number().int().min(0).default(0),
  totalLessons: z.coerce.number().int().min(0).default(0),
  price: z.coerce.number().min(0, 'Price must be positive').default(0),
  discountPrice: z.coerce.number().min(0).optional().nullable(),
  offerEndsAt: z.string().datetime().optional().nullable(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  enrollmentLimit: z.coerce.number().int().min(0).default(0),
  availableSeats: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(CourseStatus).default(CourseStatus.DRAFT),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isCrashCourse: z.boolean().default(false),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createBatchSchema = z.object({
  batchNumber: z.coerce.number().int().min(1, 'Batch number must be positive'),
  batchName: z.string().trim().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  classSchedule: z.string().trim().optional(),
  classTime: z.string().trim().optional(),
  liveMeetingUrl: z.string().url().optional().nullable(),
  recordingUrl: z.string().url().optional().nullable(),
  totalSeats: z.coerce.number().int().min(1).default(30),
  availableSeats: z.coerce.number().int().min(0).default(30),
});

export const updateBatchSchema = createBatchSchema.partial();

export const createLessonSchema = z.object({
  title: z.string().trim().min(2).max(200),
  titleBn: z.string().trim().optional(),
  description: z.string().trim().optional(),
  videoUrl: z.string().url('Invalid video URL').optional(),
  duration: z.coerce.number().int().min(0).default(0),
  order: z.coerce.number().int().min(1).default(1),
  isFree: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  moduleId: z.string().uuid().optional().nullable(),
});

export const updateLessonSchema = createLessonSchema.partial();

export const createCourseModuleSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(5000).optional().nullable(),
  order: z.coerce.number().int().min(1),
});

export const updateCourseModuleSchema = createCourseModuleSchema.partial();

export const createLessonMaterialSchema = z.object({
  title: z.string().trim().min(2).max(200),
  mediaType: z.enum(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
});

export type CourseQueryInput = z.infer<typeof courseQuerySchema>;
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CreateBatchInput = z.infer<typeof createBatchSchema>;
export type UpdateBatchInput = z.infer<typeof updateBatchSchema>;
export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
export type CreateCourseModuleInput = z.infer<typeof createCourseModuleSchema>;
export type UpdateCourseModuleInput = z.infer<typeof updateCourseModuleSchema>;
export type CreateLessonMaterialInput = z.infer<typeof createLessonMaterialSchema>;

