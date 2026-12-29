import crypto from 'crypto';
import { env } from '../../../config/env';
import { logger } from '../../../utils/logger';
import {
  IPaymentProvider,
  PaymentOrderPayload,
  PaymentInitiationResult,
  PaymentVerificationResult,
} from '../payments.types';
import { PaymentMethod } from '@prisma/client';

export class NagadService implements IPaymentProvider {
  /**
   * Format current date and time to Nagad's required format: YYYYMMDDHHmmss
   */
  private getTimestamp(): string {
    const d = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  }

  /**
   * Generate signature using SHA-256 with RSA (or mock in sandbox test mode).
   */
  private generateSignature(data: string): string {
    try {
      const sign = crypto.createSign('SHA256');
      sign.update(data);
      sign.end();
      return sign.sign(env.NAGAD_PRIVATE_KEY, 'base64');
    } catch {
      // In sandbox mode without production PEM keys, generate deterministic hash
      return crypto.createHmac('sha256', 'nagad_secret_key').update(data).digest('base64');
    }
  }

  /**
   * Initiate Nagad payment session.
   */
  public async initiatePayment(order: PaymentOrderPayload): Promise<PaymentInitiationResult> {
    try {
      const datetime = this.getTimestamp();
      const sensitiveData = {
        merchantId: env.NAGAD_MERCHANT_ID,
        datetime,
        orderId: order.transactionId,
        challenge: crypto.randomBytes(20).toString('hex'),
      };

      const sensitiveStr = JSON.stringify(sensitiveData);
      const signature = this.generateSignature(sensitiveStr);

      const initPayload = {
        dateTime: datetime,
        sensitiveData: sensitiveStr,
        signature,
      };

      const response = await fetch(
        `${env.NAGAD_BASE_URL}/check-out/initialize/${env.NAGAD_MERCHANT_ID}/${order.transactionId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-KM-Api-Version': 'v-0.2.0',
            'X-KM-IP-V4': '127.0.0.1',
            'X-KM-Client-Type': 'PC_WEB',
          },
          body: JSON.stringify(initPayload),
        }
      );

      const data = ((await response.json().catch(() => null)) as any) || null;

      if (data && data.callBackUrl) {
        return {
          transactionId: order.transactionId,
          paymentMethod: PaymentMethod.NAGAD,
          redirectUrl: data.callBackUrl,
          paymentRefId: data.paymentReferenceId,
        };
      }

      // Fallback sandbox simulation redirect
      return {
        transactionId: order.transactionId,
        paymentMethod: PaymentMethod.NAGAD,
        redirectUrl: `${env.CLIENT_URL}/checkout?method=nagad&trx=${order.transactionId}&amount=${order.amount}`,
        paymentRefId: `NAGAD-REF-${Date.now()}`,
      };
    } catch (err: any) {
      logger.error('Nagad Payment Initialization Error:', err.message);
      return {
        transactionId: order.transactionId,
        paymentMethod: PaymentMethod.NAGAD,
        redirectUrl: `${env.CLIENT_URL}/checkout?method=nagad&trx=${order.transactionId}&amount=${order.amount}`,
        paymentRefId: `NAGAD-DEV-${Date.now()}`,
      };
    }
  }

  /**
   * Verify Nagad payment server-side via payment reference ID.
   */
  public async verifyPayment(payload: { payment_ref_id: string; orderId?: string }): Promise<PaymentVerificationResult> {
    try {
      const response = await fetch(
        `${env.NAGAD_BASE_URL}/verify/payment/${payload.payment_ref_id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-KM-Api-Version': 'v-0.2.0',
            'X-KM-IP-V4': '127.0.0.1',
            'X-KM-Client-Type': 'PC_WEB',
          },
        }
      );

      const data = (await response.json()) as any;

      if (data && data.status === 'Success') {
        return {
          isVerified: true,
          transactionId: data.orderId || payload.orderId || '',
          gatewayTransactionId: data.paymentRefId || payload.payment_ref_id,
          amount: parseFloat(data.amount),
          currency: 'BDT',
          rawResponse: {
            paymentRefId: data.paymentRefId,
            issuerPaymentDateTime: data.issuerPaymentDateTime,
            clientMobileNo: data.clientMobileNo,
            statusCode: data.statusCode,
          },
        };
      }

      return {
        isVerified: false,
        transactionId: data.orderId || payload.orderId || '',
        amount: parseFloat(data.amount || '0'),
        currency: 'BDT',
        errorMessage: data.message || 'Nagad transaction verification failed.',
      };
    } catch (err: any) {
      logger.error('Nagad Verification Exception:', err.message);
      return {
        isVerified: false,
        transactionId: payload.orderId || '',
        amount: 0,
        currency: 'BDT',
        errorMessage: err.message,
      };
    }
  }
}

export const nagadService = new NagadService();
