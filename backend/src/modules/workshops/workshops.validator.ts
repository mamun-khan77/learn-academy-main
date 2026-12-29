import { z } from 'zod';
import { WorkshopStatus, WorkshopType, WorkshopRegistrationStatus } from '@prisma/client';

export const BD_PHONE_REGEX = /^(\+?880|0)1[3-9]\d{8}$/;

export function normalizeBdPhone(phone: string): string {
  return phone.replace(/[\s-]/g, '');
}

export const createWorkshopSchema = z.object({
  title: z.string().min(3, 'Workshop title must be at least 3 characters'),
  titleBn: z.string().optional(),
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must only contain lowercase letters, numbers, and hyphens'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  descriptionBn: z.string().optional(),
  thumbnail: z.string().url('Thumbnail must be a valid URL').optional().or(z.literal('')),
  mentorId: z.string().uuid('Invalid mentor ID format').optional().nullable(),
  date: z.coerce.date(),
  startTime: z.string().optional(),
  duration: z.coerce.number().int().min(15).default(60),
  workshopType: z.nativeEnum(WorkshopType).default(WorkshopType.LIVE),
  meetingLink: z.string().url('Meeting link must be a valid URL').optional().or(z.literal('')),
  registrationLimit: z.coerce.number().int().min(0).default(100),
  status: z.nativeEnum(WorkshopStatus).default(WorkshopStatus.UPCOMING),
  isFree: z.coerce.boolean().default(true),
  isLive: z.coerce.boolean().default(false),
});

export const updateWorkshopSchema = createWorkshopSchema.partial();

export const workshopQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: z.nativeEnum(WorkshopStatus).optional(),
  mentorId: z.string().uuid().optional(),
  search: z.string().optional(),
  isFree: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  isLive: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
});

export const registerWorkshopSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  phone: z
    .string()
    .trim()
    .refine((val) => BD_PHONE_REGEX.test(normalizeBdPhone(val)), {
      message: 'Enter a valid Bangladeshi mobile number (e.g., 01712345678 or +8801712345678)',
    }),
});

export const updateRegistrationStatusSchema = z.object({
  registrationStatus: z.nativeEnum(WorkshopRegistrationStatus),
});

export type CreateWorkshopInput = z.infer<typeof createWorkshopSchema>;
export type UpdateWorkshopInput = z.infer<typeof updateWorkshopSchema>;
export type WorkshopQueryInput = z.infer<typeof workshopQuerySchema>;
export type RegisterWorkshopInput = z.infer<typeof registerWorkshopSchema>;
export type UpdateRegistrationStatusInput = z.infer<typeof updateRegistrationStatusSchema>;

