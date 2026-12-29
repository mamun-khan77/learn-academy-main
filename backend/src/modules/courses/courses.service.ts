import { CourseStatus, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { AuthUser } from '../../types/express';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../errors/AppError';
import {
  CourseQueryInput,
  CreateBatchInput,
  CreateCourseInput,
  CreateLessonInput,
  UpdateBatchInput,
  UpdateCourseInput,
  UpdateLessonInput,
} from './courses.validator';

export class CoursesService {
  /**
   * Get paginated courses with database-level search, filtering, and sorting.
   * By default (public), strictly restricts to PUBLISHED courses.
   */
  public async getCourses(query: CourseQueryInput, isPublic = true) {
    const {
      search,
      categoryId,
      difficulty,
      courseType,
      minPrice,
      maxPrice,
      instructorId,
      isFeatured,
      isPopular,
      sortBy,
      page = 1,
      limit = 10,
    } = query;

    const pageNumber = Number(page) || 1;
    const limitNumber = Number(limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    // Database WHERE clause construction
    const where: Prisma.CourseWhereInput = {
      ...(isPublic && { status: CourseStatus.PUBLISHED }),
      ...(categoryId && { categoryId }),
      ...(difficulty && { difficulty }),
      ...(courseType && { courseType }),
      ...(instructorId && { instructorId }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(isPopular !== undefined && { isPopular }),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            price: {
              ...(minPrice !== undefined && { gte: minPrice }),
              ...(maxPrice !== undefined && { lte: maxPrice }),
            },
          }
        : {}),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { titleBn: { contains: search, mode: 'insensitive' } },
          { subtitle: { contains: search, mode: 'insensitive' } },
          { subtitleBn: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    // Database SORTING construction
    let orderBy: Prisma.CourseOrderByWithRelationInput = { createdAt: 'desc' };
    switch (sortBy) {
      case 'popular':
        orderBy = { enrolledCount: 'desc' };
        break;
      case 'rating':
        orderBy = { rating: 'desc' };
        break;
      case 'price_low':
        orderBy = { price: 'asc' };
        break;
      case 'price_high':
        orderBy = { price: 'desc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    // Execute count and paginated query in parallel to prevent N+1 queries
    const [total, courses] = await Promise.all([
      prisma.course.count({ where }),
      prisma.course.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy,
        include: {
          category: {
            select: { id: true, name: true, nameBn: true, slug: true, icon: true },
          },
          instructor: {
            select: {
              id: true,
              name: true,
              nameBn: true,
              designation: true,
              designationBn: true,
              profileImage: true,
            },
          },
          batches: {
            where: { availableSeats: { gt: 0 } },
            orderBy: { startDate: 'asc' },
            take: 2,
          },
        },
      }),
    ]);

    return {
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Retrieve a single course by its unique slug.
   */
  public async getCourseBySlug(slug: string, isPublic = true) {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        category: true,
        instructor: true,
        batches: {
          orderBy: { batchNumber: 'asc' },
        },
        lessons: {
          where: isPublic ? { isPublished: true } : undefined,
          orderBy: { order: 'asc' },
        },
        testimonials: {
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!course) {
      throw new NotFoundError(`Course with slug '${slug}' not found.`);
    }

    if (isPublic && course.status !== CourseStatus.PUBLISHED) {
      throw new NotFoundError(`Course '${slug}' is currently not available.`);
    }

    return course;
  }

  /**
   * Create a new course (Admins or Instructors).
   */
  public async createCourse(input: CreateCourseInput, user: AuthUser) {
    const existing = await prisma.course.findUnique({
      where: { slug: input.slug },
    });
    if (existing) {
      throw new ConflictError(`A course with slug '${input.slug}' already exists.`);
    }

    let finalInstructorId = input.instructorId || null;

    // If an instructor is creating the course, link to their instructor profile
    if (user.role === Role.INSTRUCTOR) {
      const instructorProfile = await prisma.instructor.findUnique({
        where: { userId: user.id },
      });
      if (!instructorProfile) {
        throw new BadRequestError('Instructor profile not found for this user account.');
      }
      finalInstructorId = instructorProfile.id;
    }

    const discountPercentage =
      input.discountPrice && input.price > 0
        ? Math.round(((input.price - input.discountPrice) / input.price) * 100)
        : null;

    return prisma.course.create({
      data: {
        ...input,
        instructorId: finalInstructorId,
        discountPercentage,
        offerEndsAt: input.offerEndsAt ? new Date(input.offerEndsAt) : null,
        startDate: input.startDate ? new Date(input.startDate) : null,
        endDate: input.endDate ? new Date(input.endDate) : null,
      },
      include: {
        category: true,
        instructor: true,
      },
    });
  }

  /**
   * Update an existing course with strict ownership checks.
   */
  public async updateCourse(id: string, input: UpdateCourseInput, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: { instructor: true },
    });

    if (!course) {
      throw new NotFoundError(`Course not found.`);
    }

    // Ownership check: Instructors can only edit their own assigned courses
    this.verifyCourseOwnership(course, user);

    if (input.slug && input.slug !== course.slug) {
      const slugExists = await prisma.course.findUnique({
        where: { slug: input.slug },
      });
      if (slugExists) {
        throw new ConflictError(`Course slug '${input.slug}' is already taken.`);
      }
    }

    const price = input.price !== undefined ? input.price : Number(course.price);
    const discountPrice =
      input.discountPrice !== undefined ? input.discountPrice : course.discountPrice ? Number(course.discountPrice) : null;

    const discountPercentage =
      discountPrice && price > 0 ? Math.round(((price - discountPrice) / price) * 100) : null;

    return prisma.course.update({
      where: { id },
      data: {
        ...input,
        discountPercentage,
        ...(input.offerEndsAt !== undefined && {
          offerEndsAt: input.offerEndsAt ? new Date(input.offerEndsAt) : null,
        }),
        ...(input.startDate !== undefined && {
          startDate: input.startDate ? new Date(input.startDate) : null,
        }),
        ...(input.endDate !== undefined && {
          endDate: input.endDate ? new Date(input.endDate) : null,
        }),
      },
      include: {
        category: true,
        instructor: true,
      },
    });
  }

  /**
   * Delete or Safely Archive a course.
   * If enrollments or payments exist, soft-cancels/archives the course to protect financial history.
   */
  public async deleteCourse(id: string, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: { instructor: true },
    });

    if (!course) {
      throw new NotFoundError('Course not found.');
    }

    this.verifyCourseOwnership(course, user);

    // Check existing enrollments or financial transactions
    const [enrollmentCount, paymentCount] = await Promise.all([
      prisma.enrollment.count({ where: { courseId: id } }),
      prisma.payment.count({ where: { courseId: id } }),
    ]);

    if (enrollmentCount > 0 || paymentCount > 0) {
      // Safe archival / soft delete
      await prisma.course.update({
        where: { id },
        data: {
          status: CourseStatus.CANCELLED,
          isFeatured: false,
          isPopular: false,
        },
      });

      return {
        archived: true,
        message: `Course has ${enrollmentCount} active enrollment(s) and ${paymentCount} payment record(s). It has been safely archived/cancelled rather than deleted.`,
      };
    }

    // Hard delete if clean
    await prisma.course.delete({ where: { id } });
    return {
      archived: false,
      message: 'Course deleted successfully.',
    };
  }

  // ------------------------------------------------------
  // BATCH MANAGEMENT
  // ------------------------------------------------------
  public async addBatch(courseId: string, input: CreateBatchInput, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });
    if (!course) throw new NotFoundError('Course not found.');
    this.verifyCourseOwnership(course, user);

    const existingBatch = await prisma.batch.findUnique({
      where: {
        courseId_batchNumber: {
          courseId,
          batchNumber: input.batchNumber,
        },
      },
    });
    if (existingBatch) {
      throw new ConflictError(`Batch #${input.batchNumber} already exists for this course.`);
    }

    return prisma.batch.create({
      data: {
        courseId,
        batchNumber: input.batchNumber,
        batchName: input.batchName,
        startDate: input.startDate ? new Date(input.startDate) : null,
        endDate: input.endDate ? new Date(input.endDate) : null,
        classSchedule: input.classSchedule,
        classTime: input.classTime,
        totalSeats: input.totalSeats,
        availableSeats: input.availableSeats,
      },
    });
  }

  public async updateBatch(courseId: string, batchId: string, input: UpdateBatchInput, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });
    if (!course) throw new NotFoundError('Course not found.');
    this.verifyCourseOwnership(course, user);

    return prisma.batch.update({
      where: { id: batchId },
      data: {
        ...input,
        ...(input.startDate !== undefined && {
          startDate: input.startDate ? new Date(input.startDate) : null,
        }),
        ...(input.endDate !== undefined && {
          endDate: input.endDate ? new Date(input.endDate) : null,
        }),
      },
    });
  }

  public async deleteBatch(courseId: string, batchId: string, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });
    if (!course) throw new NotFoundError('Course not found.');
    this.verifyCourseOwnership(course, user);

    await prisma.batch.delete({ where: { id: batchId } });
    return { message: 'Batch removed successfully.' };
  }

  // ------------------------------------------------------
  // LESSON MANAGEMENT
  // ------------------------------------------------------
  public async addLesson(courseId: string, input: CreateLessonInput, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });
    if (!course) throw new NotFoundError('Course not found.');
    this.verifyCourseOwnership(course, user);

    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        title: input.title,
        titleBn: input.titleBn,
        description: input.description,
        videoUrl: input.videoUrl,
        duration: input.duration,
        order: input.order,
        isFree: input.isFree,
        isPublished: input.isPublished,
      },
    });

    // Update totalLessons counter on course
    await prisma.course.update({
      where: { id: courseId },
      data: { totalLessons: { increment: 1 } },
    });

    return lesson;
  }

  public async updateLesson(courseId: string, lessonId: string, input: UpdateLessonInput, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });
    if (!course) throw new NotFoundError('Course not found.');
    this.verifyCourseOwnership(course, user);

    return prisma.lesson.update({
      where: { id: lessonId },
      data: input,
    });
  }

  public async deleteLesson(courseId: string, lessonId: string, user: AuthUser) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });
    if (!course) throw new NotFoundError('Course not found.');
    this.verifyCourseOwnership(course, user);

    await prisma.lesson.delete({ where: { id: lessonId } });

    await prisma.course.update({
      where: { id: courseId },
      data: { totalLessons: { decrement: 1 } },
    });

    return { message: 'Lesson removed successfully.' };
  }

  /**
   * Helper to verify if user has permission to manage this specific course.
   */
  private verifyCourseOwnership(
    course: { instructorId: string | null; instructor: { userId: string | null } | null },
    user: AuthUser
  ) {
    if (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) {
      return; // Admins can manage all courses
    }

    if (user.role === Role.INSTRUCTOR) {
      if (course.instructor && course.instructor.userId === user.id) {
        return; // Instructor owns this course
      }
      throw new ForbiddenError('Forbidden: You can only manage courses assigned to your instructor profile.');
    }

    throw new ForbiddenError('Forbidden: You do not have permission to manage courses.');
  }
}

export const coursesService = new CoursesService();

