import { PaymentMethod, PaymentStatus } from '@prisma/client';

export interface PaymentOrderPayload {
  transactionId: string; // Unique internal merchant transaction ID
  amount: number;        // In BDT
  currency: string;      // "BDT"
  courseId: string;
  courseTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  callbackUrl?: string;
}

export interface PaymentInitiationResult {
  transactionId: string;
  paymentMethod: PaymentMethod;
  redirectUrl?: string;
  paymentRefId?: string;
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    branchName: string;
    routingNumber?: string;
  };
  instructions?: string;
}

export interface PaymentVerificationResult {
  isVerified: boolean;
  transactionId: string;
  gatewayTransactionId?: string;
  amount: number;
  currency: string;
  rawResponse?: any;
  errorMessage?: string;
}

export interface IPaymentProvider {
  initiatePayment(order: PaymentOrderPayload): Promise<PaymentInitiationResult>;
  verifyPayment(payload: any): Promise<PaymentVerificationResult>;
}

