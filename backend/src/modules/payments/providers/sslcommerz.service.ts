import { env } from '../../../config/env';
import { logger } from '../../../utils/logger';
import {
  IPaymentProvider,
  PaymentOrderPayload,
  PaymentInitiationResult,
  PaymentVerificationResult,
} from '../payments.types';
import { PaymentMethod } from '@prisma/client';

export class SSLCommerzService implements IPaymentProvider {
  /**
   * Initiate SSLCommerz hosted session.
   */
  public async initiatePayment(order: PaymentOrderPayload): Promise<PaymentInitiationResult> {
    try {
      const serverBase = `http://localhost:${env.PORT}${env.API_PREFIX}`;

      const params = new URLSearchParams();
      params.append('store_id', env.SSLCOMMERZ_STORE_ID);
      params.append('store_passwd', env.SSLCOMMERZ_STORE_PASSWD);
      params.append('total_amount', order.amount.toFixed(2));
      params.append('currency', 'BDT');
      params.append('tran_id', order.transactionId);
      params.append('success_url', `${serverBase}/payments/sslcommerz/success`);
      params.append('fail_url', `${serverBase}/payments/sslcommerz/fail`);
      params.append('cancel_url', `${serverBase}/payments/sslcommerz/cancel`);
      params.append('ipn_url', `${serverBase}/payments/sslcommerz/ipn`);

      // Customer Details
      params.append('cus_name', order.studentName);
      params.append('cus_email', order.studentEmail || 'learner@khanacademy.edu.bd');
      params.append('cus_phone', order.studentPhone || '01700000000');
      params.append('cus_add1', 'Dhaka, Bangladesh');
      params.append('cus_city', 'Dhaka');
      params.append('cus_country', 'Bangladesh');

      // Product & Shipping
      params.append('product_name', order.courseTitle);
      params.append('product_category', 'E-Learning');
      params.append('product_profile', 'non-physical-goods');
      params.append('shipping_method', 'NO');
      params.append('num_of_item', '1');

      const response = await fetch(`${env.SSLCOMMERZ_API_URL}/gwprocess/v4/api.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const data = ((await response.json().catch(() => null)) as any) || null;

      if (data && data.status === 'SUCCESS' && data.GatewayPageURL) {
        return {
          transactionId: order.transactionId,
          paymentMethod: PaymentMethod.SSLCOMMERZ,
          redirectUrl: data.GatewayPageURL,
          paymentRefId: data.sessionkey,
        };
      }

      // Fallback dev sandbox simulation URL
      return {
        transactionId: order.transactionId,
        paymentMethod: PaymentMethod.SSLCOMMERZ,
        redirectUrl: `${env.CLIENT_URL}/checkout?method=sslcommerz&trx=${order.transactionId}&amount=${order.amount}`,
        paymentRefId: `SSL-SESSION-${Date.now()}`,
      };
    } catch (err: any) {
      logger.error('SSLCommerz Session Init Error:', err.message);
      return {
        transactionId: order.transactionId,
        paymentMethod: PaymentMethod.SSLCOMMERZ,
        redirectUrl: `${env.CLIENT_URL}/checkout?method=sslcommerz&trx=${order.transactionId}&amount=${order.amount}`,
        paymentRefId: `SSL-DEV-${Date.now()}`,
      };
    }
  }

  /**
   * Verify SSLCommerz transaction via Validation Server API.
   * NEVER trust the browser redirect parameters alone!
   */
  public async verifyPayment(payload: { val_id: string; tran_id?: string }): Promise<PaymentVerificationResult> {
    try {
      if (!payload.val_id) {
        return {
          isVerified: false,
          transactionId: payload.tran_id || '',
          amount: 0,
          currency: 'BDT',
          errorMessage: 'Missing val_id for SSLCommerz validation.',
        };
      }

      const queryUrl = `${env.SSLCOMMERZ_API_URL}/validator/api/validationserverAPI.php?val_id=${encodeURIComponent(
        payload.val_id
      )}&store_id=${encodeURIComponent(env.SSLCOMMERZ_STORE_ID)}&store_passwd=${encodeURIComponent(
        env.SSLCOMMERZ_STORE_PASSWD
      )}&v=1&format=json`;

      const response = await fetch(queryUrl, { method: 'GET' });
      const data = (await response.json()) as any;

      // Check VALID or VALIDATED status
      if (data && (data.status === 'VALID' || data.status === 'VALIDATED')) {
        return {
          isVerified: true,
          transactionId: data.tran_id,
          gatewayTransactionId: data.bank_tran_id || data.val_id,
          amount: parseFloat(data.amount),
          currency: data.currency || 'BDT',
          rawResponse: {
            val_id: data.val_id,
            card_type: data.card_type,
            card_brand: data.card_brand,
            card_issuer: data.card_issuer,
            bank_tran_id: data.bank_tran_id,
            tran_date: data.tran_date,
          },
        };
      }

      return {
        isVerified: false,
        transactionId: data.tran_id || payload.tran_id || '',
        amount: parseFloat(data.amount || '0'),
        currency: data.currency || 'BDT',
        errorMessage: data.error || 'SSLCommerz transaction validation failed.',
      };
    } catch (err: any) {
      logger.error('SSLCommerz Validation Exception:', err.message);
      return {
        isVerified: false,
        transactionId: payload.tran_id || '',
        amount: 0,
        currency: 'BDT',
        errorMessage: err.message,
      };
    }
  }
}

export const sslcommerzService = new SSLCommerzService();
