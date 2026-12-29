import { PaymentMethod } from '@prisma/client';
import {
  IPaymentProvider,
  PaymentInitiationResult,
  PaymentOrderPayload,
  PaymentVerificationResult,
} from '../payments.types';

export interface VerifiedBankAccount {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string;
  routingNumber?: string;
  swiftCode?: string;
}

/**
 * Get verified company bank accounts from environment or admin configuration.
 * Avoids hardcoding unverified banking details into production-facing source code.
 */
export function getVerifiedBankAccounts(): VerifiedBankAccount[] {
  const envConfig = process.env.BANK_ACCOUNTS_CONFIG;
  if (!envConfig) {
    return [];
  }

  try {
    const parsed = JSON.parse(envConfig);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export class BankTransferService implements IPaymentProvider {
  /**
   * Provide verified bank account deposit instructions.
   */
  public async initiatePayment(order: PaymentOrderPayload): Promise<PaymentInitiationResult> {
    const verifiedAccounts = getVerifiedBankAccounts();
    const primaryBank = verifiedAccounts.length > 0 ? verifiedAccounts[0] : undefined;

    const instructions = primaryBank
      ? `Please transfer BDT ${order.amount.toFixed(
          2
        )} to ${primaryBank.bankName} (A/C: ${primaryBank.accountNumber}). Use '${order.transactionId}' as the deposit/transfer reference. Then upload or submit your deposit slip through the portal for manual verification.`
      : `Bank transfer initiated. Your payment reference is '${order.transactionId}'. Please contact admissions/finance for current verified bank deposit instructions, or upload your deposit slip once completed.`;

    return {
      transactionId: order.transactionId,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      bankDetails: primaryBank,
      instructions,
    };
  }

  /**
   * Bank transfer verification is handled via authorized administrative review.
   */
  public async verifyPayment(payload: {
    isApproved: boolean;
    transactionId: string;
    adminId: string;
    notes?: string;
  }): Promise<PaymentVerificationResult> {
    if (payload.isApproved) {
      return {
        isVerified: true,
        transactionId: payload.transactionId,
        gatewayTransactionId: `BANK-VERIFIED-${Date.now()}`,
        amount: 0,
        currency: 'BDT',
        rawResponse: {
          verifiedBy: payload.adminId,
          verifiedAt: new Date().toISOString(),
          notes: payload.notes,
        },
      };
    }

    return {
      isVerified: false,
      transactionId: payload.transactionId,
      amount: 0,
      currency: 'BDT',
      errorMessage: payload.notes || 'Bank transfer verification rejected by administrator.',
    };
  }
}

export const bankTransferService = new BankTransferService();
