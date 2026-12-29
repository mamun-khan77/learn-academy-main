import { Router } from 'express';
import { Role } from '@prisma/client';
import { paymentsController } from './payments.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { uploadSlip } from '../../middlewares/uploadSlip';
import {
  adminBankTransferActionSchema,
  initiatePaymentSchema,
  paymentQuerySchema,
  submitBankTransferSchema,
} from './payments.validator';

const router = Router();

// Student: Initiate payment session (bKash, Nagad, SSLCommerz, Bank Transfer)
router.post(
  '/initiate',
  authenticate,
  validateRequest(initiatePaymentSchema),
  paymentsController.initiatePayment
);

// Student: Secure bank deposit slip upload (PDF/JPG/PNG/WEBP max 5MB)
router.post(
  '/bank-transfer/upload-slip',
  authenticate,
  uploadSlip.single('slip'),
  paymentsController.uploadBankSlip
);

// Student: Submit bank transfer deposit slip details
router.post(
  '/bank-transfer/submit',
  authenticate,
  validateRequest(submitBankTransferSchema),
  paymentsController.submitBankTransfer
);

// Protected: View private deposit slip file (Owner student or Admin only)
router.get('/slips/:filename', authenticate, paymentsController.getSecureSlip);

// Student/Admin: Check payment status by transaction reference
router.get('/:transactionId/status', authenticate, paymentsController.getPaymentStatus);

// Student/Admin: Reconcile single payment transaction
router.post('/reconcile/:transactionId', authenticate, paymentsController.reconcilePayment);

// ----------------------------------------------------
// Public Gateway Callbacks & Webhook IPNs
// ----------------------------------------------------
// bKash Checkout Callback
router.get('/bkash/callback', paymentsController.bKashCallback);
router.post('/bkash/callback', paymentsController.bKashCallback);

// Nagad Checkout Callback
router.get('/nagad/callback', paymentsController.nagadCallback);
router.post('/nagad/callback', paymentsController.nagadCallback);

// SSLCommerz Callbacks (Support both Form POST and browser redirect GET)
router.get('/sslcommerz/success', paymentsController.sslcommerzSuccess);
router.post('/sslcommerz/success', paymentsController.sslcommerzSuccess);
router.get('/sslcommerz/fail', paymentsController.sslcommerzFail);
router.post('/sslcommerz/fail', paymentsController.sslcommerzFail);
router.get('/sslcommerz/cancel', paymentsController.sslcommerzCancel);
router.post('/sslcommerz/cancel', paymentsController.sslcommerzCancel);
router.post('/sslcommerz/ipn', paymentsController.sslcommerzIpn);

// ----------------------------------------------------
// Protected Administrative Bank Verification & Reconciliation
// ----------------------------------------------------
router.get(
  '/admin/bank-transfers',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(paymentQuerySchema),
  paymentsController.getAdminBankTransfers
);

router.patch(
  '/admin/bank-transfers/:id/approve',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(adminBankTransferActionSchema),
  paymentsController.approveBankTransfer
);

router.patch(
  '/admin/bank-transfers/:id/reject',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(adminBankTransferActionSchema),
  paymentsController.rejectBankTransfer
);

router.post(
  '/admin/reconcile-pending',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  paymentsController.reconcilePendingPayments
);

export const paymentRoutes = router;
