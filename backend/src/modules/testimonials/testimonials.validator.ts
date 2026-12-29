import { z } from 'zod';

export const createTestimonialSchema = z.object({
  studentName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  designation: z.string().trim().min(2, 'Designation must be at least 2 characters').max(100),
  designationBn: z.string().optional().or(z.literal('')),
  testimonial: z.string().trim().min(10, 'Testimonial must be at least 10 characters').max(2000),
  testimonialBn: z.string().optional().or(z.literal('')),
  profileImage: z.string().url('Profile image must be a valid URL').optional().or(z.literal('')),
  courseId: z.string().uuid('Invalid course ID format').optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
});

export const updateTestimonialSchema = createTestimonialSchema.partial().extend({
  isApproved: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export const testimonialQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  courseId: z.string().uuid().optional(),
  isFeatured: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  isApproved: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  search: z.string().optional(),
});

export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;
export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>;
export type TestimonialQueryInput = z.infer<typeof testimonialQuerySchema>;

