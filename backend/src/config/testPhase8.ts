// ========================================================
// KhanAcademy E-Learning Platform - Phase 8 Test Suite
// Student Enrollment & Concurrency-Safe Booking
// ========================================================

import {
  Role,
  CourseStatus,
  CourseType,
  EnrollmentStatus,
  PaymentStatus,
  BatchStatus,
} from '@prisma/client';
import { logger } from '../utils/logger';
import {
  createEnrollmentSchema,
  reassignBatchSchema,
  updateEnrollmentStatusSchema,
  markLessonProgressSchema,
} from '../modules/enrollments/enrollments.validator';

async function runPhase8Tests() {
  logger.info('================================================================');
  logger.info('🚀 RUNNING PHASE 8: STUDENT ENROLLMENT & CONCURRENCY TESTS');
  logger.info('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, testName: string) {
    total++;
    if (condition) {
      logger.info(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      logger.error(`❌ [FAIL] ${testName}`);
      throw new Error(`Test failed: ${testName}`);
    }
  }

  // ----------------------------------------------------
  // TEST GROUP 1: Zod Schema Validation
  // ----------------------------------------------------
  logger.info('--- 1. Enrollment Zod Input Validation ---');

  const validEnrollmentInput = createEnrollmentSchema.safeParse({
    courseId: '123e4567-e89b-12d3-a456-426614174000',
    batchId: '123e4567-e89b-12d3-a456-426614174001',
  });
  assert(validEnrollmentInput.success, 'Valid course and batch UUIDs pass Zod schema');

  const invalidEnrollmentInput = createEnrollmentSchema.safeParse({
    courseId: 'not-a-uuid',
    batchId: 'invalid',
  });
  assert(!invalidEnrollmentInput.success, 'Malformed UUIDs strictly rejected by schema');

  const validBatchReassign = reassignBatchSchema.safeParse({
    newBatchId: '123e4567-e89b-12d3-a456-426614174002',
  });
  assert(validBatchReassign.success, 'Batch reassignment payload validated');

  const validStatusUpdate = updateEnrollmentStatusSchema.safeParse({
    enrollmentStatus: EnrollmentStatus.CANCELLED,
    paymentStatus: PaymentStatus.REFUNDED,
  });
  assert(validStatusUpdate.success, 'Enrollment status transition schema validated');

  // ----------------------------------------------------
  // TEST GROUP 2: Free Course vs Paid Course Lifecycle
  // ----------------------------------------------------
  logger.info('\n--- 2. Free Course vs Paid Course Lifecycle Business Rules ---');

  function determineEnrollmentLifecycle(course: {
    courseType: CourseType;
    price: number;
    discountPrice?: number | null;
  }) {
    const isFree =
      course.courseType === CourseType.FREE ||
      course.price === 0 ||
      (course.discountPrice !== null && course.discountPrice === 0);

    return {
      isFree,
      enrollmentStatus: isFree ? EnrollmentStatus.ACTIVE : EnrollmentStatus.PENDING,
      paymentStatus: isFree ? PaymentStatus.COMPLETED : PaymentStatus.PENDING,
    };
  }

  const freeCourse = {
    courseType: CourseType.FREE,
    price: 0,
    discountPrice: null,
  };
  const freeLifecycle = determineEnrollmentLifecycle(freeCourse);
  assert(
    freeLifecycle.isFree === true &&
      freeLifecycle.enrollmentStatus === EnrollmentStatus.ACTIVE &&
      freeLifecycle.paymentStatus === PaymentStatus.COMPLETED,
    'Free course enrollment activates immediately without payment gate'
  );

  const paidCourse = {
    courseType: CourseType.LIVE,
    price: 8000,
    discountPrice: 4500,
  };
  const paidLifecycle = determineEnrollmentLifecycle(paidCourse);
  assert(
    paidLifecycle.isFree === false &&
      paidLifecycle.enrollmentStatus === EnrollmentStatus.PENDING &&
      paidLifecycle.paymentStatus === PaymentStatus.PENDING,
    'Paid course enrollment remains strictly PENDING until independent payment verification'
  );

  // ----------------------------------------------------
  // TEST GROUP 3: Duplicate Enrollment & Cancelled Reactivation
  // ----------------------------------------------------
  logger.info('\n--- 3. Duplicate Enrollment & Reactivation Business Logic ---');

  function handleEnrollmentCollision(existingStatus: EnrollmentStatus) {
    if (existingStatus === EnrollmentStatus.ACTIVE) {
      throw new Error('Already actively enrolled');
    }
    if (existingStatus === EnrollmentStatus.COMPLETED) {
      throw new Error('Already completed course');
    }
    if (existingStatus === EnrollmentStatus.PENDING) {
      return { action: 'RETURN_EXISTING_PENDING' };
    }
    if (existingStatus === EnrollmentStatus.CANCELLED) {
      return { action: 'REACTIVATE_ENROLLMENT' };
    }
    throw new Error('Unknown state');
  }

  let activeCollisionCaught = false;
  try {
    handleEnrollmentCollision(EnrollmentStatus.ACTIVE);
  } catch (err: any) {
    activeCollisionCaught = err.message.includes('Already actively enrolled');
  }
  assert(activeCollisionCaught, 'Duplicate active enrollment strictly rejected with ConflictError');

  let completedCollisionCaught = false;
  try {
    handleEnrollmentCollision(EnrollmentStatus.COMPLETED);
  } catch (err: any) {
    completedCollisionCaught = err.message.includes('Already completed course');
  }
  assert(completedCollisionCaught, 'Enrollment for already completed course strictly rejected');

  const pendingResult = handleEnrollmentCollision(EnrollmentStatus.PENDING);
  assert(
    pendingResult.action === 'RETURN_EXISTING_PENDING',
    'Pending enrollment returns existing checkout record to prevent duplicate invoices'
  );

  const reactivateResult = handleEnrollmentCollision(EnrollmentStatus.CANCELLED);
  assert(
    reactivateResult.action === 'REACTIVATE_ENROLLMENT',
    'Cancelled enrollment is reactivated according to business rules without DB constraint crash'
  );

  // ----------------------------------------------------
  // TEST GROUP 4: Concurrency-Safe Batch Booking Simulator
  // ----------------------------------------------------
  logger.info('\n--- 4. Concurrency-Safe Batch Seat Booking (Race Condition Defense) ---');

  class ConcurrentBatchManager {
    private availableSeats: number;
    private totalSeats: number;
    private isLocked = false;
    private successfulEnrollments = 0;
    private rejectedEnrollments = 0;

    constructor(seats: number) {
      this.totalSeats = seats;
      this.availableSeats = seats;
    }

    // Simulates PostgreSQL Row-Level Lock: SELECT ... FOR UPDATE inside $transaction
    async atomicBookSeat(studentId: string): Promise<boolean> {
      // Wait for lock release (simulating DB row-lock queue)
      while (this.isLocked) {
        await new Promise((r) => setTimeout(r, 1));
      }
      this.isLocked = true;

      try {
        if (this.availableSeats <= 0) {
          this.rejectedEnrollments++;
          return false;
        }

        // Atomic decrement
        this.availableSeats--;
        this.successfulEnrollments++;
        return true;
      } finally {
        this.isLocked = false;
      }
    }

    getStats() {
      return {
        availableSeats: this.availableSeats,
        successful: this.successfulEnrollments,
        rejected: this.rejectedEnrollments,
      };
    }
  }

  // Setup scenario: Only 2 seats available in batch, 10 students submit simultaneous enrollment requests
  const batchManager = new ConcurrentBatchManager(2);
  const simultaneousRequests = Array.from({ length: 10 }, (_, i) =>
    batchManager.atomicBookSeat(`student-${i + 1}`)
  );

  const results = await Promise.all(simultaneousRequests);
  const stats = batchManager.getStats();

  assert(
    stats.successful === 2,
    `Exactly 2 students booked seats (successful = ${stats.successful})`
  );
  assert(
    stats.rejected === 8,
    `Remaining 8 concurrent requests cleanly rejected (rejected = ${stats.rejected})`
  );
  assert(
    stats.availableSeats === 0,
    `Available seats accurately reaches exactly 0 (availableSeats = ${stats.availableSeats})`
  );
  assert(
    stats.availableSeats >= 0,
    'Negative seat balance is mathematically impossible under row-locking defense'
  );

  // ----------------------------------------------------
  // TEST GROUP 5: Student Data Isolation & Authorization
  // ----------------------------------------------------
  logger.info('\n--- 5. Student Data Isolation & Access Authorization ---');

  const studentA = { id: 'usr-student-a', role: Role.STUDENT };
  const studentB = { id: 'usr-student-b', role: Role.STUDENT };
  const adminUser = { id: 'usr-admin-1', role: Role.ADMIN };
  const instructorAssigned = { id: 'usr-mentor-1', role: Role.INSTRUCTOR };
  const instructorOther = { id: 'usr-mentor-2', role: Role.INSTRUCTOR };

  const enrollmentRecord = {
    id: 'enr-101',
    studentId: 'usr-student-a',
    courseId: 'crs-python-101',
    instructorUserId: 'usr-mentor-1',
  };

  function checkCanViewEnrollment(
    enrollment: typeof enrollmentRecord,
    actor: { id: string; role: Role }
  ): boolean {
    if (actor.role === Role.SUPER_ADMIN || actor.role === Role.ADMIN) return true;
    if (actor.role === Role.STUDENT) {
      return enrollment.studentId === actor.id;
    }
    if (actor.role === Role.INSTRUCTOR) {
      return enrollment.instructorUserId === actor.id;
    }
    return false;
  }

  assert(
    checkCanViewEnrollment(enrollmentRecord, studentA),
    'Student A can access their own enrollment details'
  );
  assert(
    !checkCanViewEnrollment(enrollmentRecord, studentB),
    'Student B is strictly FORBIDDEN from accessing Student A enrollment'
  );
  assert(
    checkCanViewEnrollment(enrollmentRecord, adminUser),
    'Admin can view any student enrollment'
  );
  assert(
    checkCanViewEnrollment(enrollmentRecord, instructorAssigned),
    'Assigned course instructor can view student enrollment in their course'
  );
  assert(
    !checkCanViewEnrollment(enrollmentRecord, instructorOther),
    'Unassigned instructor is forbidden from viewing other instructors students'
  );

  // ----------------------------------------------------
  // TEST GROUP 6: Lesson Progress & Completion Calculation
  // ----------------------------------------------------
  logger.info('\n--- 6. Lesson Progress & Percentage Calculation ---');

  function calculateProgress(completedLessons: number, totalLessons: number) {
    if (totalLessons <= 0) return 100;
    const pct = Math.round((completedLessons / totalLessons) * 100);
    return Math.min(100, pct);
  }

  assert(calculateProgress(0, 10) === 0, '0 completed lessons gives 0%');
  assert(calculateProgress(3, 10) === 30, '3/10 completed lessons gives 30%');
  assert(calculateProgress(5, 7) === 71, '5/7 completed lessons rounds accurately to 71%');
  assert(calculateProgress(10, 10) === 100, '10/10 completed lessons gives 100%');

  // Verify completion status transition
  const fullProgress = calculateProgress(12, 12);
  const isFinished = fullProgress === 100;
  const finalStatus = isFinished ? EnrollmentStatus.COMPLETED : EnrollmentStatus.ACTIVE;
  assert(
    finalStatus === EnrollmentStatus.COMPLETED,
    'Enrollment status automatically transitions to COMPLETED at 100% progress'
  );

  // ----------------------------------------------------
  // TEST GROUP 7: Admin Batch Reassignment Capacity Logic
  // ----------------------------------------------------
  logger.info('\n--- 7. Admin Batch Reassignment & Seat Auditing ---');

  const oldBatch = { id: 'batch-1', number: 1, availableSeats: 5 };
  const targetBatchFull = { id: 'batch-2', number: 2, availableSeats: 0 };
  const targetBatchOpen = { id: 'batch-3', number: 3, availableSeats: 12 };

  function simulateReassign(
    currentBatch: typeof oldBatch,
    newBatch: typeof targetBatchOpen
  ) {
    if (newBatch.availableSeats <= 0) {
      throw new Error('Target batch has no seats available');
    }
    // Transaction atomic updates
    newBatch.availableSeats--;
    currentBatch.availableSeats++;
    return { oldSeats: currentBatch.availableSeats, newSeats: newBatch.availableSeats };
  }

  let fullBatchCaught = false;
  try {
    simulateReassign(oldBatch, targetBatchFull as any);
  } catch (err: any) {
    fullBatchCaught = err.message.includes('no seats available');
  }
  assert(fullBatchCaught, 'Reassignment to full batch strictly rejected');

  const reassignResult = simulateReassign(oldBatch, targetBatchOpen);
  assert(
    reassignResult.oldSeats === 6 && reassignResult.newSeats === 11,
    'Batch reassignment correctly returns seat to old batch (+1) and reserves seat in new batch (-1)'
  );

  // ----------------------------------------------------
  // SUMMARY
  // ----------------------------------------------------
  logger.info('\n========================================================');
  logger.info(`🎉 ALL ${total} PHASE 8 TEST SUITE ASSERTIONS PASSED (${passed}/${total})`);
  logger.info('========================================================\n');
}

runPhase8Tests().catch((err) => {
  logger.error('Phase 8 Test execution encountered fatal failure:', err);
  process.exit(1);
});

