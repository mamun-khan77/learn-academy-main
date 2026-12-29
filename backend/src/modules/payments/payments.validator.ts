import { z } from 'zod';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export const initiatePaymentSchema = z.object({
  courseId: z.string().uuid('Invalid course ID format'),
  batchId: z.string().uuid('Invalid batch ID format').optional().nullable(),
  paymentMethod: z.nativeEnum(PaymentMethod),
});

export const submitBankTransferSchema = z.object({
  enrollmentId: z.string().uuid('Invalid enrollment ID format'),
  bankName: z.string().trim().min(2, 'Bank name must be at least 2 characters').max(100),
  bankBranch: z.string().trim().max(100).optional().or(z.literal('')),
  accountNumber: z.string().trim().min(4, 'Account number must be at least 4 digits').max(50),
  transactionReference: z
    .string()
    .trim()
    .min(4, 'Transaction or deposit slip reference must be at least 4 characters')
    .max(100),
  amount: z.coerce.number().positive('Payment amount must be greater than 0'),
  bankSlipUrl: z.string().url('Invalid deposit slip URL').optional().or(z.literal('')),
});

export const adminBankTransferActionSchema = z.object({
  adminNotes: z.string().max(1000).optional(),
});

export const paymentQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  courseId: z.string().uuid().optional(),
  studentId: z.string().uuid().optional(),
  search: z.string().optional(),
});

export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
export type SubmitBankTransferInput = z.infer<typeof submitBankTransferSchema>;
export type AdminBankTransferActionInput = z.infer<typeof adminBankTransferActionSchema>;
export type PaymentQueryInput = z.infer<typeof paymentQuerySchema>;

