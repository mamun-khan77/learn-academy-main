import { CourseStatus, CourseType, EnrollmentStatus, PaymentMethod, PaymentStatus, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { AuthUser } from '../../types/express';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../errors/AppError';
import { logger } from '../../utils/logger';
import {
  InitiatePaymentInput,
  PaymentQueryInput,
  SubmitBankTransferInput,
} from './payments.validator';
import { PaymentOrderPayload } from './payments.types';
import { bKashService } from './providers/bkash.service';
import { nagadService } from './providers/nagad.service';
import { sslcommerzService } from './providers/sslcommerz.service';
import { bankTransferService, getVerifiedBankAccounts } from './providers/bankTransfer.service';

export class PaymentsService {
  /**
   * Helper: Generate a collision-resistant unique internal merchant transaction ID.
   * Format: KA-PAY-YYYYMMDD-XXXXX
   */
  private generateTransactionId(): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `KA-PAY-${dateStr}-${randomHex}`;
  }

  /**
   * Initiate a payment session.
   * ALWAYS retrieves authoritative course pricing from database; NEVER trusts client-supplied amounts!
   */
  public async initiatePayment(user: AuthUser, input: InitiatePaymentInput) {
    const student = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, fullName: true, email: true, phone: true },
    });

    if (!student) {
      throw new NotFoundError('Student user profile not found.');
    }

    // 1. Fetch course from database
    const course = await prisma.course.findUnique({
      where: { id: input.courseId },
    });

    if (!course) {
      throw new NotFoundError(`Course with ID '${input.courseId}' not found.`);
    }

    if (course.status !== CourseStatus.PUBLISHED) {
      throw new BadRequestError('Payments are only accepted for published courses.');
    }

    // 2. Authoritative Price Calculation in BDT
    const regularPrice = Number(course.price);
    const discountPrice = course.discountPrice !== null ? Number(course.discountPrice) : null;
    const finalAmount = discountPrice !== null ? discountPrice : regularPrice;

    // Check if course is free
    const isFree =
      course.courseType === CourseType.FREE ||
      finalAmount === 0 ||
      (discountPrice !== null && discountPrice === 0);

    // 3. Find or Create Enrollment
    let enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: student.id,
          courseId: course.id,
        },
      },
    });

    if (enrollment && enrollment.enrollmentStatus === EnrollmentStatus.ACTIVE) {
      throw new ConflictError('You are already actively enrolled in this course.');
    }

    if (isFree) {
      // Free Course: Fast-track immediate activation
      if (!enrollment) {
        enrollment = await prisma.enrollment.create({
          data: {
            studentId: student.id,
            courseId: course.id,
            batchId: input.batchId || null,
            enrollmentStatus: EnrollmentStatus.ACTIVE,
            paymentStatus: PaymentStatus.COMPLETED,
          },
        });
      } else {
        enrollment = await prisma.enrollment.update({
          where: { id: enrollment.id },
          data: {
            enrollmentStatus: EnrollmentStatus.ACTIVE,
            paymentStatus: PaymentStatus.COMPLETED,
          },
        });
      }

      return {
        isFree: true,
        transactionId: `FREE-${Date.now()}`,
        amount: 0,
        currency: 'BDT',
        message: 'This course is free! Your enrollment has been activated immediately.',
        enrollment,
      };
    }

    // Paid Course: Create pending enrollment if not present
    if (!enrollment) {
      enrollment = await prisma.enrollment.create({
        data: {
          studentId: student.id,
          courseId: course.id,
          batchId: input.batchId || null,
          enrollmentStatus: EnrollmentStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
        },
      });
    }

    // 4. Create internal Payment record
    const transactionId = this.generateTransactionId();

    const payment = await prisma.payment.create({
      data: {
        studentId: student.id,
        courseId: course.id,
        enrollmentId: enrollment.id,
        amount: finalAmount,
        currency: 'BDT',
        paymentMethod: input.paymentMethod,
        transactionId,
        paymentStatus: PaymentStatus.PENDING,
      },
    });

    const orderPayload: PaymentOrderPayload = {
      transactionId,
      amount: finalAmount,
      currency: 'BDT',
      courseId: course.id,
      courseTitle: course.title,
      studentId: student.id,
      studentName: student.fullName,
      studentEmail: student.email,
      studentPhone: student.phone || '01700000000',
    };

    // 5. Dispatch to selected Payment Provider
    let providerResult;
    switch (input.paymentMethod) {
      case PaymentMethod.BKASH:
        providerResult = await bKashService.initiatePayment(orderPayload);
        break;
      case PaymentMethod.NAGAD:
        providerResult = await nagadService.initiatePayment(orderPayload);
        break;
      case PaymentMethod.SSLCOMMERZ:
        providerResult = await sslcommerzService.initiatePayment(orderPayload);
        break;
      case PaymentMethod.BANK_TRANSFER:
        providerResult = await bankTransferService.initiatePayment(orderPayload);
        break;
      default:
        throw new BadRequestError(`Unsupported payment method: ${input.paymentMethod}`);
    }

    return {
      isFree: false,
      paymentId: payment.id,
      amount: finalAmount,
      currency: 'BDT',
      enrollmentId: enrollment.id,
      ...providerResult,
    };
  }

  /**
   * Idempotent atomic success handler.
   * Marks payment as COMPLETED and activates associated course enrollment in a single transaction.
   * Protects against duplicate callbacks and race conditions.
   */
  public async processPaymentSuccess(
    transactionId: string,
    gatewayTransactionId?: string,
    gatewayPayload?: any,
    verifiedAmount?: number,
    verifiedCurrency?: string
  ) {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { transactionId },
        include: { enrollment: true, course: true },
      });

      if (!payment) {
        throw new NotFoundError(`Payment transaction '${transactionId}' not found.`);
      }

      // Idempotency: If already completed, safely return existing state
      if (payment.paymentStatus === PaymentStatus.COMPLETED) {
        logger.info(`[Payment] Idempotent duplicate callback received for transaction: ${transactionId}.`);
        return {
          payment,
          isDuplicate: true,
          message: 'Payment has already been processed and verified.',
        };
      }

      // Financial Integrity Verification: Strict validation of gateway amount & currency
      if (verifiedAmount !== undefined && Math.abs(Number(payment.amount) - verifiedAmount) >= 0.01) {
        logger.error(
          `[Payment Security] Amount mismatch for ${transactionId}: DB expected ৳${payment.amount}, gateway reported ৳${verifiedAmount}`
        );
        throw new BadRequestError('Payment amount mismatch between database record and gateway verification.');
      }

      if (verifiedCurrency !== undefined && payment.currency !== verifiedCurrency) {
        logger.error(
          `[Payment Security] Currency mismatch for ${transactionId}: DB expected ${payment.currency}, gateway reported ${verifiedCurrency}`
        );
        throw new BadRequestError('Payment currency mismatch between database record and gateway verification.');
      }

      // 1. Atomically update Payment record
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          paymentStatus: PaymentStatus.COMPLETED,
          gatewayTransactionId: gatewayTransactionId || payment.gatewayTransactionId,
          paidAt: new Date(),
          paymentResponse: gatewayPayload || undefined,
        },
      });

      // 2. Atomically activate Enrollment
      if (payment.enrollmentId) {
        await tx.enrollment.update({
          where: { id: payment.enrollmentId },
          data: {
            enrollmentStatus: EnrollmentStatus.ACTIVE,
            paymentStatus: PaymentStatus.COMPLETED,
          },
        });
      }

      logger.info(
        `[Payment] Transaction ${transactionId} confirmed! Enrollment ${payment.enrollmentId} activated.`
      );

      return {
        payment: updatedPayment,
        isDuplicate: false,
        message: 'Payment verified successfully. Course enrollment is now active!',
      };
    });
  }

  /**
   * Process payment failure or cancellation.
   */
  public async processPaymentFailure(
    transactionId: string,
    status: PaymentStatus = PaymentStatus.FAILED,
    reason?: string,
    gatewayPayload?: any
  ) {
    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { transactionId },
      });

      if (!payment) {
        throw new NotFoundError(`Payment transaction '${transactionId}' not found.`);
      }

      if (payment.paymentStatus === PaymentStatus.COMPLETED) {
        logger.warn(
          `[Payment] Attempted to mark already completed transaction ${transactionId} as failed. Refused.`
        );
        return payment;
      }

      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          paymentStatus: status,
          paymentResponse: {
            failureReason: reason,
            ...(gatewayPayload || {}),
          },
        },
      });

      if (payment.enrollmentId) {
        await tx.enrollment.update({
          where: { id: payment.enrollmentId },
          data: {
            paymentStatus: status,
          },
        });
      }

      return updatedPayment;
    });
  }

  /**
   * Student submits bank transfer deposit slip details.
   */
  public async submitBankTransfer(studentId: string, input: SubmitBankTransferInput) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: input.enrollmentId },
      include: { course: true },
    });

    if (!enrollment) {
      throw new NotFoundError(`Enrollment '${input.enrollmentId}' not found.`);
    }

    if (enrollment.studentId !== studentId) {
      throw new ForbiddenError('You can only submit bank transfer details for your own enrollment.');
    }

    if (enrollment.enrollmentStatus === EnrollmentStatus.ACTIVE) {
      throw new ConflictError('This enrollment is already active.');
    }

    const transactionId = this.generateTransactionId();

    const payment = await prisma.payment.create({
      data: {
        studentId,
        courseId: enrollment.courseId,
        enrollmentId: enrollment.id,
        amount: input.amount,
        currency: 'BDT',
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        transactionId,
        gatewayTransactionId: input.transactionReference,
        bankName: input.bankName,
        bankBranch: input.bankBranch || null,
        accountNumber: input.accountNumber,
        bankSlipUrl: input.bankSlipUrl || null,
        paymentStatus: PaymentStatus.PENDING,
        adminNotes: 'Awaiting administrative verification of bank deposit slip.',
      },
    });

    return {
      paymentId: payment.id,
      transactionId,
      status: PaymentStatus.PENDING,
      message:
        'Your bank deposit slip details have been received and submitted for manual verification. Our team will verify and activate your enrollment within 24 hours.',
    };
  }

  /**
   * Admin: List pending bank transfers.
   */
  public async getAdminBankTransfers(query: PaymentQueryInput, user: AuthUser) {
    if (user.role !== Role.SUPER_ADMIN && user.role !== Role.ADMIN) {
      throw new ForbiddenError('Only administrators can review bank transfers.');
    }

    const pageNumber = Number(query?.page) || 1;
    const limitNumber = Number(query?.limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    const { paymentStatus, search } = query;

    const where: Prisma.PaymentWhereInput = {
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      ...(paymentStatus && { paymentStatus }),
      ...(search && {
        OR: [
          { transactionId: { contains: search, mode: 'insensitive' } },
          { gatewayTransactionId: { contains: search, mode: 'insensitive' } },
          { student: { fullName: { contains: search, mode: 'insensitive' } } },
          { student: { email: { contains: search, mode: 'insensitive' } } },
          { bankName: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [total, payments] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            select: { id: true, fullName: true, email: true, phone: true },
          },
          course: {
            select: { id: true, title: true, titleBn: true, price: true },
          },
          enrollment: {
            select: { id: true, enrollmentStatus: true, batchId: true },
          },
        },
      }),
    ]);

    return {
      payments,
      officialAccounts: getVerifiedBankAccounts(),
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber) || 1,
      },
    };
  }

  /**
   * Admin: Approve bank transfer and activate enrollment atomically.
   */
  public async approveBankTransfer(paymentId: string, adminUser: AuthUser, adminNotes?: string) {
    if (adminUser.role !== Role.SUPER_ADMIN && adminUser.role !== Role.ADMIN) {
      throw new ForbiddenError('Only administrators can approve bank transfers.');
    }

    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: { enrollment: true },
      });

      if (!payment) {
        throw new NotFoundError(`Payment with ID '${paymentId}' not found.`);
      }

      if (payment.paymentStatus === PaymentStatus.COMPLETED) {
        throw new BadRequestError('This payment has already been approved and completed.');
      }

      // Update Payment
      const updatedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: {
          paymentStatus: PaymentStatus.COMPLETED,
          paidAt: new Date(),
          verifiedBy: adminUser.id,
          verifiedAt: new Date(),
          adminNotes: adminNotes || 'Bank deposit slip verified and approved by administrator.',
        },
      });

      // Activate Enrollment
      if (payment.enrollmentId) {
        await tx.enrollment.update({
          where: { id: payment.enrollmentId },
          data: {
            enrollmentStatus: EnrollmentStatus.ACTIVE,
            paymentStatus: PaymentStatus.COMPLETED,
          },
        });
      }

      return {
        payment: updatedPayment,
        message: 'Bank transfer approved successfully. Student enrollment is now active!',
      };
    });
  }

  /**
   * Admin: Reject bank transfer.
   */
  public async rejectBankTransfer(paymentId: string, adminUser: AuthUser, rejectionReason?: string) {
    if (adminUser.role !== Role.SUPER_ADMIN && adminUser.role !== Role.ADMIN) {
      throw new ForbiddenError('Only administrators can reject bank transfers.');
    }

    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
      });

      if (!payment) {
        throw new NotFoundError(`Payment with ID '${paymentId}' not found.`);
      }

      if (payment.paymentStatus === PaymentStatus.COMPLETED) {
        throw new BadRequestError('Cannot reject an already completed payment.');
      }

      const updatedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: {
          paymentStatus: PaymentStatus.FAILED,
          verifiedBy: adminUser.id,
          verifiedAt: new Date(),
          adminNotes: rejectionReason || 'Bank deposit slip rejected: Invalid or unverified transaction reference.',
        },
      });

      if (payment.enrollmentId) {
        await tx.enrollment.update({
          where: { id: payment.enrollmentId },
          data: {
            paymentStatus: PaymentStatus.FAILED,
          },
        });
      }

      return {
        payment: updatedPayment,
        message: 'Bank transfer has been rejected.',
      };
    });
  }

  /**
   * Check status of a payment by transactionId.
   */
  public async getPaymentStatus(transactionId: string, user: AuthUser) {
    const payment = await prisma.payment.findUnique({
      where: { transactionId },
      include: {
        course: { select: { id: true, title: true, titleBn: true } },
        enrollment: { select: { id: true, enrollmentStatus: true } },
      },
    });

    if (!payment) {
      throw new NotFoundError(`Payment transaction '${transactionId}' not found.`);
    }

    if (user.role === Role.STUDENT && payment.studentId !== user.id) {
      throw new ForbiddenError('Access denied: You can only check your own payments.');
    }

    return payment;
  }

  /**
   * Reconcile payment status and heal desynchronized enrollment state.
   * Handles network interruption, interrupted callbacks, and delayed gateway verification.
   */
  public async reconcilePayment(transactionId: string, user: AuthUser) {
    const payment = await prisma.payment.findUnique({
      where: { transactionId },
      include: { enrollment: true, course: true },
    });

    if (!payment) {
      throw new NotFoundError(`Payment with transaction ID '${transactionId}' not found.`);
    }

    if (user.role === Role.STUDENT && payment.studentId !== user.id) {
      throw new ForbiddenError('Access denied: You can only reconcile your own payments.');
    }

    // Case 1: Payment already marked COMPLETED
    if (payment.paymentStatus === PaymentStatus.COMPLETED) {
      // Heal enrollment if it was left in PENDING
      if (payment.enrollmentId && payment.enrollment?.enrollmentStatus !== EnrollmentStatus.ACTIVE) {
        await prisma.enrollment.update({
          where: { id: payment.enrollmentId },
          data: {
            enrollmentStatus: EnrollmentStatus.ACTIVE,
            paymentStatus: PaymentStatus.COMPLETED,
          },
        });
        return {
          status: PaymentStatus.COMPLETED,
          reconciled: true,
          message:
            'Payment was verified. Associated course enrollment has been synchronized and activated.',
          payment,
        };
      }

      return {
        status: PaymentStatus.COMPLETED,
        reconciled: false,
        message: 'Payment and course enrollment are already fully reconciled and active.',
        payment,
      };
    }

    // Case 2: Payment is still PENDING -> Query provider API independently
    let isVerified = false;
    let gatewayTrxId = payment.gatewayTransactionId || undefined;
    let rawResponse: any = undefined;

    if (payment.paymentMethod === PaymentMethod.BKASH && payment.gatewayTransactionId) {
      const v = await bKashService.verifyPayment({ paymentID: payment.gatewayTransactionId });
      isVerified = v.isVerified;
      gatewayTrxId = v.gatewayTransactionId;
      rawResponse = v.rawResponse;
    } else if (payment.paymentMethod === PaymentMethod.SSLCOMMERZ && payment.gatewayTransactionId) {
      const v = await sslcommerzService.verifyPayment({
        val_id: payment.gatewayTransactionId,
        tran_id: transactionId,
      });
      isVerified = v.isVerified;
      gatewayTrxId = v.gatewayTransactionId;
      rawResponse = v.rawResponse;
    } else if (payment.paymentMethod === PaymentMethod.NAGAD && payment.gatewayTransactionId) {
      const v = await nagadService.verifyPayment({
        payment_ref_id: payment.gatewayTransactionId,
      });
      isVerified = v.isVerified;
      gatewayTrxId = v.gatewayTransactionId;
      rawResponse = v.rawResponse;
    }

    if (isVerified) {
      const successResult = await this.processPaymentSuccess(
        transactionId,
        gatewayTrxId,
        rawResponse
      );
      return {
        status: PaymentStatus.COMPLETED,
        reconciled: true,
        message: 'Provider confirmed payment success. Payment and enrollment reconciled and activated!',
        payment: successResult.payment,
      };
    }

    // Check timeout expiration
    const ageMs = Date.now() - new Date(payment.createdAt).getTime();
    const isExpired = ageMs > 30 * 60 * 1000;

    return {
      status: payment.paymentStatus,
      reconciled: false,
      isExpired,
      message: isExpired
        ? 'Payment session has expired without provider confirmation. Please initiate a new payment.'
        : 'Payment is still pending verification from the payment provider.',
      payment,
    };
  }

  /**
   * Admin: Scan and reconcile all pending payments older than threshold.
   */
  public async reconcilePendingPayments(adminUser: AuthUser) {
    if (adminUser.role !== Role.SUPER_ADMIN && adminUser.role !== Role.ADMIN) {
      throw new ForbiddenError('Only administrators can run batch payment reconciliation.');
    }

    const pendingPayments = await prisma.payment.findMany({
      where: {
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: { in: [PaymentMethod.BKASH, PaymentMethod.NAGAD, PaymentMethod.SSLCOMMERZ] },
      },
      take: 50,
      orderBy: { createdAt: 'desc' },
    });

    const results = [];
    for (const p of pendingPayments) {
      try {
        const res = await this.reconcilePayment(p.transactionId, adminUser);
        results.push({ transactionId: p.transactionId, result: res });
      } catch (err: any) {
        results.push({ transactionId: p.transactionId, error: err.message });
      }
    }

    return {
      scanned: pendingPayments.length,
      results,
    };
  }
}

export const paymentsService = new PaymentsService();
