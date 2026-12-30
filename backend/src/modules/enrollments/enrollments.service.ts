import {
  BatchStatus,
  CourseStatus,
  CourseType,
  EnrollmentStatus,
  PaymentStatus,
  Prisma,
  Role,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { AuthUser } from '../../types/express';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../errors/AppError';
import {
  CreateEnrollmentInput,
  EnrollmentQueryInput,
  ReassignBatchInput,
  UpdateEnrollmentStatusInput,
} from './enrollments.validator';

export class EnrollmentsService {
  /**
   * Enroll in a course (Concurrency-Safe PostgreSQL Transaction with Row-Level Locking).
   * Validates course/batch availability, prevents overbooking, and enforces payment lifecycle.
   */
  public async enrollInCourse(input: CreateEnrollmentInput, user: AuthUser) {
    const studentId = user.id;

    return prisma.$transaction(async (tx) => {
      // 1. Fetch course details
      const course = await tx.course.findUnique({
        where: { id: input.courseId },
      });

      if (!course) {
        throw new NotFoundError(`Course with ID '${input.courseId}' not found.`);
      }

      if (course.status !== CourseStatus.PUBLISHED) {
        throw new BadRequestError('Enrollment is only allowed for published courses.');
      }

      // Check course-level overall capacity
      if (course.enrollmentLimit > 0 && course.enrolledCount >= course.enrollmentLimit) {
        throw new BadRequestError('This course has reached its total enrollment limit.');
      }

      // 2. Check for existing enrollment for this student and course
      const existingEnrollment = await tx.enrollment.findUnique({
        where: {
          studentId_courseId: {
            studentId,
            courseId: course.id,
          },
        },
      });

      if (existingEnrollment) {
        if (existingEnrollment.enrollmentStatus === EnrollmentStatus.ACTIVE) {
          throw new ConflictError('You are already actively enrolled in this course.');
        }
        if (existingEnrollment.enrollmentStatus === EnrollmentStatus.COMPLETED) {
          throw new ConflictError('You have already completed this course.');
        }
        if (existingEnrollment.enrollmentStatus === EnrollmentStatus.PENDING) {
          return {
            enrollment: existingEnrollment,
            message: 'You already have a pending enrollment for this course. Please complete payment.',
            isReactivated: false,
          };
        }
        // If CANCELLED, proceed to reactivate under the business rules below!
      }

      // 3. Batch Booking with Row-Level Locking
      let selectedBatchId: string | null = null;
      if (input.batchId) {
        // Concurrency-safe: lock the batch row for update
        const batches = await tx.$queryRaw<
          Array<{
            id: string;
            courseId: string;
            batchNumber: number;
            totalSeats: number;
            availableSeats: number;
            status: string;
          }>
        >`SELECT id, "courseId", "batchNumber", "totalSeats", "availableSeats", status FROM "batches" WHERE id = ${input.batchId} FOR UPDATE`;

        if (!batches || batches.length === 0) {
          throw new NotFoundError(`Batch with ID '${input.batchId}' not found.`);
        }

        const batch = batches[0];
        if (batch.courseId !== course.id) {
          throw new BadRequestError('The selected batch does not belong to this course.');
        }

        if (batch.status === BatchStatus.COMPLETED || batch.status === BatchStatus.CANCELLED) {
          throw new BadRequestError(`Batch #${batch.batchNumber} is not open for new enrollments.`);
        }

        if (batch.availableSeats <= 0) {
          throw new BadRequestError(`Batch #${batch.batchNumber} has no available seats remaining.`);
        }

        // Atomically decrement available seats
        await tx.batch.update({
          where: { id: batch.id },
          data: { availableSeats: { decrement: 1 } },
        });

        selectedBatchId = batch.id;
      }

      // 4. Free Course vs Paid Course Lifecycle
      const isFree =
        course.courseType === CourseType.FREE ||
        Number(course.price) === 0 ||
        (course.discountPrice !== null && Number(course.discountPrice) === 0);

      const initialEnrollmentStatus = isFree ? EnrollmentStatus.ACTIVE : EnrollmentStatus.PENDING;
      const initialPaymentStatus = isFree ? PaymentStatus.COMPLETED : PaymentStatus.PENDING;

      let enrollment;

      // 5. Reactivate cancelled enrollment OR create new enrollment
      if (existingEnrollment && existingEnrollment.enrollmentStatus === EnrollmentStatus.CANCELLED) {
        enrollment = await tx.enrollment.update({
          where: { id: existingEnrollment.id },
          data: {
            batchId: selectedBatchId,
            enrollmentStatus: initialEnrollmentStatus,
            paymentStatus: initialPaymentStatus,
            enrollmentDate: new Date(),
            progress: 0.0,
          },
          include: {
            course: true,
            batch: true,
          },
        });
      } else {
        enrollment = await tx.enrollment.create({
          data: {
            studentId,
            courseId: course.id,
            batchId: selectedBatchId,
            enrollmentStatus: initialEnrollmentStatus,
            paymentStatus: initialPaymentStatus,
            progress: 0.0,
          },
          include: {
            course: true,
            batch: true,
          },
        });
      }

      // 6. Increment course enrolledCount
      await tx.course.update({
        where: { id: course.id },
        data: { enrolledCount: { increment: 1 } },
      });

      return {
        enrollment,
        isFree,
        message: isFree
          ? 'Enrollment successful! You now have full active access to this course.'
          : 'Enrollment initiated. Please complete your payment to activate access.',
        isReactivated: Boolean(existingEnrollment),
      };
    });
  }

  /**
   * Get authenticated student's enrolled courses.
   */
  public async getMyCourses(studentId: string, query: EnrollmentQueryInput) {
    const pageNumber = Number(query?.page) || 1;
    const limitNumber = Number(query?.limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    const where: Prisma.EnrollmentWhereInput = {
      studentId,
      ...(query?.enrollmentStatus && { enrollmentStatus: query.enrollmentStatus }),
    };

    const [total, enrollments] = await Promise.all([
      prisma.enrollment.count({ where }),
      prisma.enrollment.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: { enrollmentDate: 'desc' },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              titleBn: true,
              slug: true,
              subtitle: true,
              thumbnail: true,
              courseType: true,
              difficulty: true,
              duration: true,
              totalLessons: true,
              instructor: {
                select: {
                  id: true,
                  name: true,
                  nameBn: true,
                  profileImage: true,
                  designation: true,
                },
              },
            },
          },
          batch: {
            select: {
              id: true,
              batchNumber: true,
              batchName: true,
              startDate: true,
              endDate: true,
              classSchedule: true,
              classTime: true,
              status: true,
            },
          },
          _count: {
            select: {
              lessonProgress: {
                where: { isCompleted: true },
              },
            },
          },
        },
      }),
    ]);

    const formattedEnrollments = enrollments.map((e) => ({
      id: e.id,
      courseId: e.courseId,
      batchId: e.batchId,
      enrollmentDate: e.enrollmentDate,
      enrollmentStatus: e.enrollmentStatus,
      paymentStatus: e.paymentStatus,
      progress: e.progress,
      certificateIssued: e.certificateIssued,
      completedLessonsCount: e._count.lessonProgress,
      totalLessons: e.course.totalLessons,
      course: e.course,
      batch: e.batch,
    }));

    return {
      enrollments: formattedEnrollments,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber) || 1,
      },
    };
  }

  /**
   * Get single enrollment details by ID (Student Dashboard & Learning Center).
   * Verifies that students can only access their own enrollments.
   */
  public async getEnrollmentById(id: string, user: AuthUser) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        course: {
          include: {
            instructor: {
              select: {
                id: true,
                userId: true,
                name: true,
                nameBn: true,
                profileImage: true,
                designation: true,
              },
            },
            lessons: {
              where: { isPublished: true },
              orderBy: { order: 'asc' },
              select: {
                id: true,
                courseId: true,
                title: true,
                titleBn: true,
                description: true,
                duration: true,
                order: true,
                isFree: true,
                isPublished: true,
                moduleId: true,
                module: {
                  select: { id: true, title: true, order: true },
                },
                materials: {
                  select: { id: true, title: true, mediaType: true, createdAt: true },
                },
              },
            },
          },
        },
        batch: true,
        lessonProgress: {
          select: {
            lessonId: true,
            isCompleted: true,
            completedAt: true,
          },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundError(`Enrollment with ID '${id}' not found.`);
    }

    // Role-based permission & isolation check
    if (user.role === Role.STUDENT && enrollment.studentId !== user.id) {
      throw new ForbiddenError('Access denied: You can only access your own enrollments.');
    }

    if (user.role === Role.INSTRUCTOR) {
      if (enrollment.course.instructor?.userId !== user.id) {
        throw new ForbiddenError('Access denied: You can only view enrollments for your assigned courses.');
      }
    }

    // Build completed lesson map
    const completedLessonMap = new Set(
      enrollment.lessonProgress.filter((p) => p.isCompleted).map((p) => p.lessonId)
    );

    const lessonsWithStatus = enrollment.course.lessons.map((lesson) => ({
      ...lesson,
      isCompleted: completedLessonMap.has(lesson.id),
    }));

    return {
      ...enrollment,
      course: {
        ...enrollment.course,
        lessons: lessonsWithStatus,
      },
      completedLessonsCount: completedLessonMap.size,
      totalLessons: enrollment.course.lessons.length,
    };
  }

  /**
   * Mark lesson progress (Complete / Incomplete) for an active enrollment.
   */
  public async markLessonProgress(
    enrollmentId: string,
    lessonId: string,
    isCompleted: boolean,
    user: AuthUser
  ) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: {
        course: {
          include: {
            lessons: {
              where: { isPublished: true },
              select: { id: true },
            },
          },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundError(`Enrollment with ID '${enrollmentId}' not found.`);
    }

    // Security check: Only the enrolled student can mark their lesson progress
    if (user.role === Role.STUDENT && enrollment.studentId !== user.id) {
      throw new ForbiddenError('Access denied: You can only track progress for your own enrollments.');
    }

    if (enrollment.enrollmentStatus !== EnrollmentStatus.ACTIVE) {
      throw new BadRequestError('Progress tracking is only available for active enrollments.');
    }

    // Validate that the lesson belongs to this course
    const validLesson = enrollment.course.lessons.find((l) => l.id === lessonId);
    if (!validLesson) {
      throw new NotFoundError('Lesson not found or not published in this course.');
    }

    // Upsert lesson progress
    await prisma.lessonProgress.upsert({
      where: {
        enrollmentId_lessonId: {
          enrollmentId,
          lessonId,
        },
      },
      update: {
        isCompleted,
        completedAt: new Date(),
      },
      create: {
        studentId: enrollment.studentId,
        enrollmentId,
        lessonId,
        isCompleted,
      },
    });

    // Recalculate course completion percentage
    const completedCount = await prisma.lessonProgress.count({
      where: {
        enrollmentId,
        isCompleted: true,
      },
    });

    const totalLessons = enrollment.course.lessons.length;
    const progressPercentage =
      totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 100;

    const isFinished = progressPercentage === 100;

    const updatedEnrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        progress: progressPercentage,
        ...(isFinished && { enrollmentStatus: EnrollmentStatus.COMPLETED }),
      },
    });

    return {
      enrollmentId,
      lessonId,
      isCompleted,
      progress: updatedEnrollment.progress,
      completedLessons: completedCount,
      totalLessons,
      isFinished,
      message: isFinished
        ? 'Congratulations! You have completed 100% of this course!'
        : `Lesson progress updated. Course progress: ${progressPercentage}%`,
    };
  }

  /**
   * Admin: Paginated enrollment listing with filters & search.
   */
  public async getAdminEnrollments(query: EnrollmentQueryInput, user: AuthUser) {
    const pageNumber = Number(query?.page) || 1;
    const limitNumber = Number(query?.limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    const { courseId, studentId, batchId, enrollmentStatus, paymentStatus, search } = query;

    // Instructor filter: restrict to courses taught by instructor
    let instructorCourseIds: string[] | undefined;
    if (user.role === Role.INSTRUCTOR) {
      const instructor = await prisma.instructor.findUnique({
        where: { userId: user.id },
        select: { courses: { select: { id: true } } },
      });
      instructorCourseIds = instructor?.courses.map((c) => c.id) || [];
    }

    const where: Prisma.EnrollmentWhereInput = {
      ...(courseId && { courseId }),
      ...(studentId && { studentId }),
      ...(batchId && { batchId }),
      ...(enrollmentStatus && { enrollmentStatus }),
      ...(paymentStatus && { paymentStatus }),
      ...(instructorCourseIds && { courseId: { in: instructorCourseIds } }),
      ...(search && {
        OR: [
          { student: { fullName: { contains: search, mode: 'insensitive' } } },
          { student: { email: { contains: search, mode: 'insensitive' } } },
          { student: { phone: { contains: search, mode: 'insensitive' } } },
          { course: { title: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [total, enrollments] = await Promise.all([
      prisma.enrollment.count({ where }),
      prisma.enrollment.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: { enrollmentDate: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          course: {
            select: {
              id: true,
              title: true,
              titleBn: true,
              slug: true,
              price: true,
            },
          },
          batch: {
            select: {
              id: true,
              batchNumber: true,
              batchName: true,
            },
          },
        },
      }),
    ]);

    return {
      enrollments,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber) || 1,
      },
    };
  }

  /**
   * Admin: Reassign student to another batch with concurrency-safe seat capacity validation.
   */
  public async reassignBatch(enrollmentId: string, input: ReassignBatchInput, user: AuthUser) {
    if (user.role !== Role.SUPER_ADMIN && user.role !== Role.ADMIN) {
      throw new ForbiddenError('Only administrators can reassign student batches.');
    }

    return prisma.$transaction(async (tx) => {
      const enrollment = await tx.enrollment.findUnique({
        where: { id: enrollmentId },
        include: { batch: true },
      });

      if (!enrollment) {
        throw new NotFoundError(`Enrollment '${enrollmentId}' not found.`);
      }

      if (enrollment.batchId === input.newBatchId) {
        return {
          enrollment,
          message: 'Student is already assigned to this batch.',
        };
      }

      // Lock and check new batch
      const newBatches = await tx.$queryRaw<
        Array<{
          id: string;
          courseId: string;
          batchNumber: number;
          availableSeats: number;
          status: string;
        }>
      >`SELECT id, "courseId", "batchNumber", "availableSeats", status FROM "batches" WHERE id = ${input.newBatchId} FOR UPDATE`;

      if (!newBatches || newBatches.length === 0) {
        throw new NotFoundError('Target batch not found.');
      }

      const targetBatch = newBatches[0];
      if (targetBatch.courseId !== enrollment.courseId) {
        throw new BadRequestError('Target batch belongs to a different course.');
      }

      if (targetBatch.availableSeats <= 0) {
        throw new BadRequestError(`Target Batch #${targetBatch.batchNumber} has no available seats.`);
      }

      // Decrement seat from target batch
      await tx.batch.update({
        where: { id: targetBatch.id },
        data: { availableSeats: { decrement: 1 } },
      });

      // Increment seat back to old batch if one was assigned
      if (enrollment.batchId) {
        await tx.batch.update({
          where: { id: enrollment.batchId },
          data: { availableSeats: { increment: 1 } },
        });
      }

      // Update enrollment
      const updated = await tx.enrollment.update({
        where: { id: enrollmentId },
        data: { batchId: targetBatch.id },
        include: {
          course: true,
          batch: true,
          student: {
            select: { id: true, fullName: true, email: true },
          },
        },
      });

      return {
        enrollment: updated,
        message: `Student successfully reassigned to Batch #${targetBatch.batchNumber}.`,
      };
    });
  }

  /**
   * Admin: Update enrollment status (e.g. CANCELLED, ACTIVE, COMPLETED).
   * Restores batch seat if cancelled.
   */
  public async updateEnrollmentStatus(
    enrollmentId: string,
    input: UpdateEnrollmentStatusInput,
    user: AuthUser
  ) {
    if (user.role !== Role.SUPER_ADMIN && user.role !== Role.ADMIN) {
      throw new ForbiddenError('Only administrators can update enrollment statuses.');
    }

    return prisma.$transaction(async (tx) => {
      const enrollment = await tx.enrollment.findUnique({
        where: { id: enrollmentId },
      });

      if (!enrollment) {
        throw new NotFoundError(`Enrollment '${enrollmentId}' not found.`);
      }

      // If cancelling an active or pending enrollment with a batch, return the seat
      if (
        input.enrollmentStatus === EnrollmentStatus.CANCELLED &&
        enrollment.enrollmentStatus !== EnrollmentStatus.CANCELLED
      ) {
        if (enrollment.batchId) {
          await tx.batch.update({
            where: { id: enrollment.batchId },
            data: { availableSeats: { increment: 1 } },
          });
        }
        await tx.course.update({
          where: { id: enrollment.courseId },
          data: { enrolledCount: { decrement: 1 } },
        });
      }

      const updated = await tx.enrollment.update({
        where: { id: enrollmentId },
        data: {
          ...(input.enrollmentStatus && { enrollmentStatus: input.enrollmentStatus }),
          ...(input.paymentStatus && { paymentStatus: input.paymentStatus }),
          ...(input.batchId !== undefined && { batchId: input.batchId }),
        },
        include: {
          course: true,
          batch: true,
          student: {
            select: { id: true, fullName: true, email: true },
          },
        },
      });

      return {
        enrollment: updated,
        message: 'Enrollment status updated successfully.',
      };
    });
  }
}

export const enrollmentsService = new EnrollmentsService();

