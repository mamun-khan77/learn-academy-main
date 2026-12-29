import { z } from 'zod';
import { CorporateLeadStatus } from '@prisma/client';
import { BD_PHONE_REGEX, normalizeBdPhone } from '../workshops/workshops.validator';

export const createCorporateLeadSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  phone: z
    .string()
    .trim()
    .refine((val) => BD_PHONE_REGEX.test(normalizeBdPhone(val)), {
      message: 'Enter a valid Bangladeshi mobile number (e.g., 01XXXXXXXXX)',
    }),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  companyName: z.string().trim().min(2, 'Company name must be at least 2 characters').optional().or(z.literal('')),
  teamSize: z.coerce.number().int().positive().optional().nullable(),
  requirements: z.string().max(2000).optional().or(z.literal('')),
  courseId: z.string().uuid().optional().nullable(),
  workshopId: z.string().uuid().optional().nullable(),
});

export const updateCorporateLeadSchema = z.object({
  status: z.nativeEnum(CorporateLeadStatus).optional(),
  notes: z.string().max(2000).optional(),
  companyName: z.string().trim().min(2).optional(),
  teamSize: z.coerce.number().int().positive().optional().nullable(),
});

export const corporateQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: z.nativeEnum(CorporateLeadStatus).optional(),
  search: z.string().optional(),
});

export type CreateCorporateLeadInput = z.infer<typeof createCorporateLeadSchema>;
export type UpdateCorporateLeadInput = z.infer<typeof updateCorporateLeadSchema>;
export type CorporateQueryInput = z.infer<typeof corporateQuerySchema>;

