import { z } from 'zod';
import { EnrollmentStatus, PaymentStatus } from '@prisma/client';

export const createEnrollmentSchema = z.object({
  courseId: z.string().uuid('Invalid course ID format'),
  batchId: z.string().uuid('Invalid batch ID format').optional().nullable(),
});

export const enrollmentQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  courseId: z.string().uuid().optional(),
  studentId: z.string().uuid().optional(),
  batchId: z.string().uuid().optional(),
  enrollmentStatus: z.nativeEnum(EnrollmentStatus).optional(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  search: z.string().optional(),
});

export const reassignBatchSchema = z.object({
  newBatchId: z.string().uuid('Invalid new batch ID format'),
});

export const updateEnrollmentStatusSchema = z.object({
  enrollmentStatus: z.nativeEnum(EnrollmentStatus).optional(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  batchId: z.string().uuid().optional().nullable(),
});

export const markLessonProgressSchema = z.object({
  isCompleted: z.boolean().default(true),
});

export type CreateEnrollmentInput = z.infer<typeof createEnrollmentSchema>;
export type EnrollmentQueryInput = z.infer<typeof enrollmentQuerySchema>;
export type ReassignBatchInput = z.infer<typeof reassignBatchSchema>;
export type UpdateEnrollmentStatusInput = z.infer<typeof updateEnrollmentStatusSchema>;
export type MarkLessonProgressInput = z.infer<typeof markLessonProgressSchema>;

