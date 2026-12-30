import { z } from 'zod';

export const instructorApplicationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  profileImage: z.string().url().optional(),
  designation: z.string().trim().min(2).max(120),
  expertise: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  qualifications: z.string().trim().min(2).max(5000),
  biography: z.string().trim().min(20).max(10000),
});

export const adminCreateInstructorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  profileImage: z.string().url().optional(),
  designation: z.string().trim().min(2).max(120),
  expertise: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  qualifications: z.string().trim().min(2).max(5000),
  biography: z.string().trim().min(20).max(10000),
});

export const reviewInstructorSchema = z.object({
  approvalStatus: z.enum(['APPROVED', 'REJECTED']),
  reviewNotes: z.string().trim().max(2000).optional().nullable(),
});

export const instructorStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateInstructorProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  designation: z.string().trim().min(2).max(120).optional(),
  expertise: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  qualifications: z.string().trim().min(2).max(5000).optional().nullable(),
  biography: z.string().trim().min(20).max(10000).optional(),
  profileImage: z.string().url().optional().nullable(),
});

export const instructorPermissionsSchema = z.object({
  permissions: z.array(z.enum([
    'course.view',
    'course.create',
    'course.update',
    'course.delete',
    'enrollment.view',
    'enrollment.manage',
  ])).max(6).nullable(),
});

export const createInstructorSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  nameBn: z.string().trim().optional(),
  designation: z.string().trim().min(2, 'Designation must be at least 2 characters'),
  designationBn: z.string().trim().optional(),
  biography: z.string().trim().min(10, 'Biography must be at least 10 characters'),
  biographyBn: z.string().trim().optional(),
  profileImage: z.string().url('Invalid image URL').optional(),
  experience: z.string().trim().optional(),
  qualifications: z.string().trim().optional().nullable(),
  expertise: z.array(z.string().trim()).default([]),
  socialLinks: z
    .object({
      linkedin: z.string().url().optional(),
      github: z.string().url().optional(),
      twitter: z.string().url().optional(),
      website: z.string().url().optional(),
    })
    .optional(),
  userId: z.string().uuid().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateInstructorSchema = createInstructorSchema.partial();

export type CreateInstructorInput = z.infer<typeof createInstructorSchema>;
export type UpdateInstructorInput = z.infer<typeof updateInstructorSchema>;
export type InstructorApplicationInput = z.infer<typeof instructorApplicationSchema>;
export type AdminCreateInstructorInput = z.infer<typeof adminCreateInstructorSchema>;
export type UpdateInstructorProfileInput = z.infer<typeof updateInstructorProfileSchema>;

