import { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { env } from '../../config/env';
import { paymentsService } from './payments.service';
import { bKashService } from './providers/bkash.service';
import { nagadService } from './providers/nagad.service';
import { sslcommerzService } from './providers/sslcommerz.service';
import { getVerifiedBankAccounts } from './providers/bankTransfer.service';
import { validateFileMagicBytes, SLIPS_DIR } from '../../middlewares/uploadSlip';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';
import { PaymentStatus, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../errors/AppError';
import { logger } from '../../utils/logger';

export class PaymentsController {
  // Student: Initiate checkout session
  public async initiatePayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await paymentsService.initiatePayment(req.user!, req.body);
      sendSuccess(res, result, 'Payment initiated successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // bKash: Callback / IPN
  public async bKashCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const paymentID = (req.query.paymentID || req.body.paymentID) as string;
      const status = (req.query.status || req.body.status) as string;

      if (!paymentID || status !== 'success') {
        const failureUrl = `${env.CLIENT_URL}/checkout?payment=failed&provider=bkash&reason=${encodeURIComponent(status || 'cancelled')}`;
        return res.redirect(failureUrl);
      }

      // Independent server-side execution & verification
      const verification = await bKashService.verifyPayment({ paymentID });

      if (verification.isVerified && verification.transactionId) {
        await paymentsService.processPaymentSuccess(
          verification.transactionId,
          verification.gatewayTransactionId,
          verification.rawResponse,
          verification.amount,
          verification.currency
        );

        return res.redirect(
          `${env.CLIENT_URL}/dashboard?payment=success&trx=${verification.transactionId}&provider=bkash`
        );
      }

      const failReason = verification.errorMessage || 'Verification failed';
      return res.redirect(
        `${env.CLIENT_URL}/checkout?payment=failed&provider=bkash&reason=${encodeURIComponent(failReason)}`
      );
    } catch (err) {
      logger.error('bKash Callback Processing Error:', err);
      return res.redirect(`${env.CLIENT_URL}/checkout?payment=error&provider=bkash`);
    }
  }

  // Nagad: Callback
  public async nagadCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payment_ref_id = (req.query.payment_ref_id || req.body.payment_ref_id) as string;
      const status = (req.query.status || req.body.status) as string;

      if (!payment_ref_id || status !== 'Success') {
        return res.redirect(
          `${env.CLIENT_URL}/checkout?payment=failed&provider=nagad&reason=${encodeURIComponent(status || 'cancelled')}`
        );
      }

      const verification = await nagadService.verifyPayment({ payment_ref_id });

      if (verification.isVerified && verification.transactionId) {
        await paymentsService.processPaymentSuccess(
          verification.transactionId,
          verification.gatewayTransactionId,
          verification.rawResponse,
          verification.amount,
          verification.currency
        );

        return res.redirect(
          `${env.CLIENT_URL}/dashboard?payment=success&trx=${verification.transactionId}&provider=nagad`
        );
      }

      return res.redirect(
        `${env.CLIENT_URL}/checkout?payment=failed&provider=nagad&reason=${encodeURIComponent(
          verification.errorMessage || 'Verification failed'
        )}`
      );
    } catch (err) {
      logger.error('Nagad Callback Processing Error:', err);
      return res.redirect(`${env.CLIENT_URL}/checkout?payment=error&provider=nagad`);
    }
  }

  // SSLCommerz: Success Callback (Form POST or Redirect GET)
  public async sslcommerzSuccess(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const val_id = (req.body.val_id || req.query.val_id) as string;
      const tran_id = (req.body.tran_id || req.query.tran_id) as string;

      if (!val_id || !tran_id) {
        return res.redirect(`${env.CLIENT_URL}/checkout?payment=failed&provider=sslcommerz&reason=missing_parameters`);
      }

      // CRITICAL: Validate with SSLCommerz server before activating!
      const verification = await sslcommerzService.verifyPayment({ val_id, tran_id });

      if (verification.isVerified) {
        await paymentsService.processPaymentSuccess(
          tran_id,
          verification.gatewayTransactionId,
          verification.rawResponse,
          verification.amount,
          verification.currency
        );

        return res.redirect(
          `${env.CLIENT_URL}/dashboard?payment=success&trx=${tran_id}&provider=sslcommerz`
        );
      }

      return res.redirect(
        `${env.CLIENT_URL}/checkout?payment=failed&provider=sslcommerz&trx=${tran_id}`
      );
    } catch (err) {
      logger.error('SSLCommerz Success Handler Error:', err);
      return res.redirect(`${env.CLIENT_URL}/checkout?payment=error&provider=sslcommerz`);
    }
  }

  // SSLCommerz: Fail Callback
  public async sslcommerzFail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tran_id = (req.body.tran_id || req.query.tran_id) as string;
      const error = (req.body.error || req.query.error || 'Payment failed on SSLCommerz') as string;
      if (tran_id) {
        await paymentsService.processPaymentFailure(tran_id, PaymentStatus.FAILED, error, req.body || req.query);
      }
      return res.redirect(
        `${env.CLIENT_URL}/checkout?payment=failed&provider=sslcommerz&trx=${tran_id || ''}`
      );
    } catch (err) {
      next(err);
    }
  }

  // SSLCommerz: Cancel Callback
  public async sslcommerzCancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tran_id = (req.body.tran_id || req.query.tran_id) as string;
      if (tran_id) {
        await paymentsService.processPaymentFailure(
          tran_id,
          PaymentStatus.CANCELLED,
          'User cancelled transaction',
          req.body || req.query
        );
      }
      return res.redirect(
        `${env.CLIENT_URL}/checkout?payment=cancelled&provider=sslcommerz&trx=${tran_id || ''}`
      );
    } catch (err) {
      next(err);
    }
  }

  // SSLCommerz: IPN (Instant Payment Notification)
  public async sslcommerzIpn(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { val_id, tran_id, status } = req.body;

      if (status === 'VALID' || status === 'VALIDATED') {
        const verification = await sslcommerzService.verifyPayment({ val_id, tran_id });
        if (verification.isVerified) {
          await paymentsService.processPaymentSuccess(
            tran_id,
            verification.gatewayTransactionId,
            verification.rawResponse,
            verification.amount,
            verification.currency
          );
        }
      } else if (tran_id) {
        await paymentsService.processPaymentFailure(tran_id, PaymentStatus.FAILED, status, req.body);
      }

      res.status(200).send('IPN received and processed.');
    } catch (err) {
      logger.error('SSLCommerz IPN Handler Error:', err);
      res.status(500).send('IPN processing error.');
    }
  }

  // Student: Submit bank transfer deposit slip
  public async submitBankTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await paymentsService.submitBankTransfer(req.user!.id, req.body);
      sendSuccess(res, result, result.message, HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Get all bank transfers
  public async getAdminBankTransfers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await paymentsService.getAdminBankTransfers(req.query as any, req.user!);
      sendSuccess(res, data, 'Bank transfers retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Approve bank transfer
  public async approveBankTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await paymentsService.approveBankTransfer(
        req.params.id,
        req.user!,
        req.body.adminNotes
      );
      sendSuccess(res, result.payment, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Reject bank transfer
  public async rejectBankTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await paymentsService.rejectBankTransfer(
        req.params.id,
        req.user!,
        req.body.adminNotes
      );
      sendSuccess(res, result.payment, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Student/Admin: Check payment status by transactionId
  public async getPaymentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payment = await paymentsService.getPaymentStatus(req.params.transactionId, req.user!);
      sendSuccess(res, payment, 'Payment status retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Student: Upload secure bank deposit slip file
  public async uploadBankSlip(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new BadRequestError('No deposit slip file uploaded.');
      }

      // Defense-in-depth: Validate file header magic bytes to prevent MIME spoofing
      if (!validateFileMagicBytes(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path);
        } catch {
          // ignore cleanup error
        }
        throw new BadRequestError('File content signature is invalid. Only genuine JPG, PNG, WEBP, and PDF documents are permitted.');
      }

      const slipUrl = `/api/v1/payments/slips/${req.file.filename}`;
      sendSuccess(res, { slipUrl, filename: req.file.filename }, 'Deposit slip uploaded securely.');
    } catch (err) {
      next(err);
    }
  }

  // Authorized: Access private deposit slip document (Owner or Admin only)
  public async getSecureSlip(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { filename } = req.params;
      const safeFilename = path.basename(filename);
      const filePath = path.resolve(SLIPS_DIR, safeFilename);

      // Path traversal prevention: Ensure resolved path stays strictly within SLIPS_DIR
      if (!filePath.startsWith(SLIPS_DIR)) {
        throw new ForbiddenError('Path traversal attempt detected.');
      }

      if (!fs.existsSync(filePath)) {
        throw new NotFoundError('Deposit slip document not found.');
      }

      const user = req.user!;
      if (user.role !== Role.SUPER_ADMIN && user.role !== Role.ADMIN) {
        const payment = await prisma.payment.findFirst({
          where: {
            bankSlipUrl: { contains: safeFilename },
            studentId: user.id,
          },
        });
        if (!payment) {
          throw new ForbiddenError('Access denied: You do not have permission to view this document.');
        }
      }

      return res.sendFile(filePath);
    } catch (err) {
      next(err);
    }
  }

  // Student/Admin: Reconcile single payment transaction
  public async reconcilePayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await paymentsService.reconcilePayment(req.params.transactionId, req.user!);
      sendSuccess(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Reconcile all pending payments in batch
  public async reconcilePendingPayments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await paymentsService.reconcilePendingPayments(req.user!);
      sendSuccess(res, result, 'Batch payment reconciliation completed successfully.');
    } catch (err) {
      next(err);
    }
  }
}

export const paymentsController = new PaymentsController();

