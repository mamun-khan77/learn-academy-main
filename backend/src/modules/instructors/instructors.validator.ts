import { z } from 'zod';

export const createInstructorSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  nameBn: z.string().trim().optional(),
  designation: z.string().trim().min(2, 'Designation must be at least 2 characters'),
  designationBn: z.string().trim().optional(),
  biography: z.string().trim().min(10, 'Biography must be at least 10 characters'),
  biographyBn: z.string().trim().optional(),
  profileImage: z.string().url('Invalid image URL').optional(),
  experience: z.string().trim().optional(),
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

