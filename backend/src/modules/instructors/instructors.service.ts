import bcrypt from 'bcryptjs';
import { InstructorApprovalStatus, Prisma, Role, UserStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { ConflictError, ForbiddenError, NotFoundError } from '../../errors/AppError';
import {
  CreateInstructorInput,
  InstructorApplicationInput,
  AdminCreateInstructorInput,
  UpdateInstructorInput,
  UpdateInstructorProfileInput,
} from './instructors.validator';

export class InstructorsService {
  public async getAllInstructors(includeInactive = false) {
    return prisma.instructor.findMany({
      where: includeInactive
        ? undefined
        : { isActive: true, approvalStatus: InstructorApprovalStatus.APPROVED, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        courses: {
          where: { status: 'PUBLISHED' },
          select: { id: true, title: true, titleBn: true, slug: true, thumbnail: true, rating: true },
        },
      },
    });
  }

  public async getInstructorById(id: string) {
    const instructor = await prisma.instructor.findUnique({
      where: { id },
      include: {
        courses: {
          where: { status: 'PUBLISHED' },
          include: { category: true },
        },
        workshops: {
          where: { status: { in: ['UPCOMING', 'LIVE'] } },
        },
      },
    });
    if (
      !instructor ||
      !instructor.isActive ||
      instructor.approvalStatus !== InstructorApprovalStatus.APPROVED ||
      instructor.deletedAt
    ) {
      throw new NotFoundError('Instructor not found.');
    }
    return instructor;
  }

  public async apply(input: InstructorApplicationInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictError('An account with this email address already exists.');

    const passwordHash = await bcrypt.hash(input.password, 12);
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: input.name,
          email: input.email,
          passwordHash,
          profileImage: input.profileImage ?? null,
          role: Role.INSTRUCTOR,
          status: UserStatus.ACTIVE,
        },
      });

      const instructor = await tx.instructor.create({
        data: {
          userId: user.id,
          name: input.name,
          designation: input.designation,
          biography: input.biography,
          profileImage: input.profileImage ?? null,
          expertise: input.expertise,
          qualifications: input.qualifications,
          approvalStatus: InstructorApprovalStatus.PENDING,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          designation: true,
          approvalStatus: true,
          createdAt: true,
        },
      });

      return instructor;
    });
  }

  public async createManagedInstructor(input: AdminCreateInstructorInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictError('An account with this email address already exists.');
    const passwordHash = await bcrypt.hash(input.password, 12);

    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: input.name,
          email: input.email,
          passwordHash,
          profileImage: input.profileImage ?? null,
          role: Role.INSTRUCTOR,
          status: UserStatus.ACTIVE,
        },
      });
      return tx.instructor.create({
        data: {
          userId: user.id,
          name: input.name,
          designation: input.designation,
          biography: input.biography,
          profileImage: input.profileImage ?? null,
          expertise: input.expertise,
          qualifications: input.qualifications,
          approvalStatus: InstructorApprovalStatus.APPROVED,
          isActive: true,
        },
        include: { user: { select: { id: true, fullName: true, email: true, status: true } } },
      });
    });
  }

  public async getManagedInstructors() {
    return prisma.instructor.findMany({
      orderBy: [{ approvalStatus: 'asc' }, { createdAt: 'desc' }],
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true, status: true } },
        _count: { select: { courses: true, workshops: true } },
      },
    });
  }

  public async review(id: string, approvalStatus: InstructorApprovalStatus, reviewNotes?: string | null) {
    const instructor = await prisma.instructor.findUnique({ where: { id }, select: { id: true, userId: true } });
    if (!instructor) throw new NotFoundError('Instructor not found.');

    return prisma.$transaction(async (tx) => {
      const updated = await tx.instructor.update({
        where: { id },
        data: {
          approvalStatus,
          reviewedAt: new Date(),
          reviewNotes: reviewNotes ?? null,
          isActive: approvalStatus === InstructorApprovalStatus.APPROVED,
        },
        include: { user: { select: { id: true, fullName: true, email: true, status: true } } },
      });
      if (instructor.userId) {
        await tx.user.update({
          where: { id: instructor.userId },
          data: { status: approvalStatus === InstructorApprovalStatus.APPROVED ? UserStatus.ACTIVE : UserStatus.INACTIVE },
        });
      }
      return updated;
    });
  }

  public async setActive(id: string, isActive: boolean) {
    const instructor = await prisma.instructor.findUnique({ where: { id }, select: { id: true, userId: true, approvalStatus: true } });
    if (!instructor) throw new NotFoundError('Instructor not found.');
    if (isActive && instructor.approvalStatus !== InstructorApprovalStatus.APPROVED) {
      throw new ForbiddenError('Only approved instructors can be activated.');
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.instructor.update({ where: { id }, data: { isActive } });
      if (instructor.userId) {
        await tx.user.update({
          where: { id: instructor.userId },
          data: { status: isActive ? UserStatus.ACTIVE : UserStatus.INACTIVE },
        });
      }
      return updated;
    });
  }

  public async setPermissions(id: string, permissions: string[] | null) {
    const instructor = await prisma.instructor.findUnique({ where: { id }, select: { id: true } });
    if (!instructor) throw new NotFoundError('Instructor not found.');
    return prisma.instructor.update({
      where: { id },
      data: { permissions: permissions === null ? Prisma.DbNull : permissions },
    });
  }

  public async getDashboard(userId: string) {
    const instructor = await prisma.instructor.findUnique({
      where: { userId },
      include: {
        courses: {
          where: { deletedAt: null },
          orderBy: { updatedAt: 'desc' },
          include: {
            batches: { orderBy: { startDate: 'asc' } },
            lessons: { orderBy: { order: 'asc' }, include: { module: true, materials: true } },
            testimonials: {
              where: { isApproved: true, deletedAt: null },
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
            _count: { select: { enrollments: true } },
          },
        },
      },
    });
    if (!instructor || instructor.approvalStatus !== InstructorApprovalStatus.APPROVED || !instructor.isActive) {
      throw new ForbiddenError('An approved instructor profile is required.');
    }

    const courseIds = instructor.courses.map((course) => course.id);
    const [activeStudents, totalStudents, enrollmentProgress, recentEnrollments] = await Promise.all([
      prisma.enrollment.count({ where: { courseId: { in: courseIds }, enrollmentStatus: 'ACTIVE' } }),
      prisma.enrollment.count({ where: { courseId: { in: courseIds } } }),
      prisma.enrollment.aggregate({
        where: { courseId: { in: courseIds }, enrollmentStatus: 'ACTIVE' },
        _avg: { progress: true },
      }),
      prisma.enrollment.findMany({
        where: { courseId: { in: courseIds } },
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          student: { select: { id: true, fullName: true, email: true, profileImage: true } },
          course: { select: { id: true, title: true } },
          batch: { select: { id: true, batchName: true, batchNumber: true } },
        },
      }),
    ]);

    return {
      instructor,
      stats: {
        courses: instructor.courses.length,
        publishedCourses: instructor.courses.filter((course) => course.status === 'PUBLISHED').length,
        activeStudents,
        totalStudents,
        averageProgress: Math.round(enrollmentProgress._avg.progress ?? 0),
        averageRating: instructor.courses.length
          ? Number(
              (
                instructor.courses.reduce((total, course) => total + course.rating, 0) /
                instructor.courses.length
              ).toFixed(1)
            )
          : 0,
      },
      recentEnrollments,
    };
  }

  public async getStudents(userId: string) {
    const instructor = await prisma.instructor.findUnique({
      where: { userId },
      select: { id: true, approvalStatus: true, isActive: true },
    });
    if (!instructor || instructor.approvalStatus !== 'APPROVED' || !instructor.isActive) {
      throw new ForbiddenError('An approved instructor profile is required.');
    }
    return prisma.enrollment.findMany({
      where: { course: { instructorId: instructor.id } },
      orderBy: { createdAt: 'desc' },
      include: {
        student: { select: { id: true, fullName: true, email: true, profileImage: true } },
        course: { select: { id: true, title: true, titleBn: true } },
        batch: { select: { id: true, batchName: true, batchNumber: true } },
        _count: { select: { lessonProgress: { where: { isCompleted: true } } } },
      },
    });
  }

  public async updateOwnProfile(userId: string, input: UpdateInstructorProfileInput) {
    const instructor = await prisma.instructor.findUnique({ where: { userId }, select: { id: true } });
    if (!instructor) throw new NotFoundError('Instructor profile not found.');
    return prisma.$transaction(async (tx) => {
      const updated = await tx.instructor.update({
        where: { id: instructor.id },
        data: input,
      });
      if (input.name !== undefined || input.profileImage !== undefined) {
        await tx.user.update({
          where: { id: userId },
          data: {
            ...(input.name !== undefined && { fullName: input.name }),
            ...(input.profileImage !== undefined && { profileImage: input.profileImage }),
          },
        });
      }
      return updated;
    });
  }

  public async createInstructor(input: CreateInstructorInput) {
    return prisma.instructor.create({ data: input });
  }

  public async updateInstructor(id: string, input: UpdateInstructorInput) {
    const existing = await prisma.instructor.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Instructor not found.');

    return prisma.instructor.update({
      where: { id },
      data: input,
    });
  }

  public async deleteInstructor(id: string) {
    const count = await prisma.course.count({ where: { instructorId: id } });
    if (count > 0) {
      // Soft-deactivate if courses are linked to prevent breaking existing courses
      await prisma.instructor.update({ where: { id }, data: { isActive: false } });
      return { message: `Instructor has ${count} assigned course(s) and has been deactivated.` };
    }
    await prisma.instructor.delete({ where: { id } });
    return { message: 'Instructor deleted successfully.' };
  }
}

export const instructorsService = new InstructorsService();

