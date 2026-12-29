import { Prisma, Role, WorkshopRegistrationStatus, WorkshopStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { AuthUser } from '../../types/express';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../errors/AppError';
import {
  CreateWorkshopInput,
  normalizeBdPhone,
  RegisterWorkshopInput,
  UpdateRegistrationStatusInput,
  UpdateWorkshopInput,
  WorkshopQueryInput,
} from './workshops.validator';

export class WorkshopsService {
  /**
   * Helper: Check if a user has instructor ownership or admin privileges.
   */
  private async verifyWorkshopOwnership(
    workshop: { mentorId: string | null; mentor?: { userId: string | null } | null },
    user: AuthUser
  ) {
    if (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) {
      return;
    }

    if (user.role === Role.INSTRUCTOR) {
      if (workshop.mentor?.userId === user.id) {
        return;
      }
      // If mentor was not included in workshop object, query mentor
      if (workshop.mentorId) {
        const mentor = await prisma.instructor.findUnique({
          where: { id: workshop.mentorId },
          select: { userId: true },
        });
        if (mentor && mentor.userId === user.id) {
          return;
        }
      }
      throw new ForbiddenError('Forbidden: You can only manage workshops assigned to your instructor profile.');
    }

    throw new ForbiddenError('Forbidden: You do not have permission to manage workshops.');
  }

  /**
   * Helper: Strip private meetingLink for public/unauthorized viewers.
   */
  private sanitizeWorkshop<T extends { meetingLink?: string | null }>(
    workshop: T,
    canViewMeetingLink: boolean
  ): Omit<T, 'meetingLink'> | T {
    if (!canViewMeetingLink) {
      const { meetingLink: _, ...sanitized } = workshop;
      return sanitized as any;
    }
    return workshop;
  }

  /**
   * Check if user is eligible to view private meeting links.
   */
  private canViewPrivateDetails(
    workshop: { mentorId: string | null; mentor?: { userId: string | null } | null },
    user?: AuthUser
  ): boolean {
    if (!user) return false;
    if (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) return true;
    if (user.role === Role.INSTRUCTOR) {
      return workshop.mentor?.userId === user.id;
    }
    return false;
  }

  /**
   * Get paginated workshops.
   * Public requests only see UPCOMING/LIVE workshops (unless explicitly filtered) and NEVER see meetingLink.
   */
  public async getWorkshops(query: WorkshopQueryInput, user?: AuthUser) {
    const { page, limit, status, mentorId, search, isFree, isLive } = query;
    const skip = (page - 1) * limit;

    const isAdminOrInstructor =
      user && (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN || user.role === Role.INSTRUCTOR);

    const where: Prisma.WorkshopWhereInput = {
      ...(status ? { status } : !isAdminOrInstructor ? { status: { in: [WorkshopStatus.UPCOMING, WorkshopStatus.LIVE] } } : {}),
      ...(mentorId && { mentorId }),
      ...(isFree !== undefined && { isFree }),
      ...(isLive !== undefined && { isLive }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { titleBn: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [total, workshops] = await Promise.all([
      prisma.workshop.count({ where }),
      prisma.workshop.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isLive: 'desc' }, { date: 'asc' }],
        include: {
          mentor: {
            select: {
              id: true,
              userId: true,
              name: true,
              nameBn: true,
              designation: true,
              profileImage: true,
            },
          },
          _count: {
            select: { registrations: true },
          },
        },
      }),
    ]);

    // Sanitize meeting links for unauthorized viewers
    const sanitizedWorkshops = workshops.map((workshop) =>
      this.sanitizeWorkshop(workshop, this.canViewPrivateDetails(workshop, user))
    );

    return {
      workshops: sanitizedWorkshops,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Get single workshop by ID or slug.
   * Private meetingLink is sanitized unless authenticated as Admin or assigned mentor.
   */
  public async getWorkshopByIdOrSlug(idOrSlug: string, user?: AuthUser) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);

    const workshop = await prisma.workshop.findFirst({
      where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
      include: {
        mentor: {
          select: {
            id: true,
            userId: true,
            name: true,
            nameBn: true,
            designation: true,
            biography: true,
            profileImage: true,
          },
        },
        _count: {
          select: { registrations: true },
        },
      },
    });

    if (!workshop) {
      throw new NotFoundError(`Workshop '${idOrSlug}' not found.`);
    }

    const canView = this.canViewPrivateDetails(workshop, user);
    return this.sanitizeWorkshop(workshop, canView);
  }

  /**
   * Create a new workshop (Admin or Instructor).
   */
  public async createWorkshop(input: CreateWorkshopInput, user: AuthUser) {
    const existing = await prisma.workshop.findUnique({
      where: { slug: input.slug },
    });
    if (existing) {
      throw new ConflictError(`Workshop slug '${input.slug}' is already taken.`);
    }

    let finalMentorId = input.mentorId || null;

    if (user.role === Role.INSTRUCTOR) {
      const instructorProfile = await prisma.instructor.findUnique({
        where: { userId: user.id },
      });
      if (!instructorProfile) {
        throw new BadRequestError('Instructor profile not found for this user account.');
      }
      finalMentorId = instructorProfile.id;
    }

    return prisma.workshop.create({
      data: {
        ...input,
        mentorId: finalMentorId,
        date: new Date(input.date),
      },
      include: {
        mentor: true,
      },
    });
  }

  /**
   * Update workshop details.
   */
  public async updateWorkshop(id: string, input: UpdateWorkshopInput, user: AuthUser) {
    const workshop = await prisma.workshop.findUnique({
      where: { id },
      include: { mentor: true },
    });

    if (!workshop) {
      throw new NotFoundError(`Workshop with ID '${id}' not found.`);
    }

    await this.verifyWorkshopOwnership(workshop, user);

    if (input.slug && input.slug !== workshop.slug) {
      const existing = await prisma.workshop.findUnique({
        where: { slug: input.slug },
      });
      if (existing) {
        throw new ConflictError(`Workshop slug '${input.slug}' is already in use.`);
      }
    }

    return prisma.workshop.update({
      where: { id },
      data: {
        ...input,
        ...(input.date !== undefined && { date: new Date(input.date) }),
      },
      include: {
        mentor: true,
      },
    });
  }

  /**
   * Delete or Cancel a workshop.
   * If registrations exist, changes status to CANCELLED instead of destroying data.
   */
  public async deleteWorkshop(id: string, user: AuthUser) {
    const workshop = await prisma.workshop.findUnique({
      where: { id },
      include: {
        mentor: true,
        _count: { select: { registrations: true } },
      },
    });

    if (!workshop) {
      throw new NotFoundError(`Workshop with ID '${id}' not found.`);
    }

    await this.verifyWorkshopOwnership(workshop, user);

    if (workshop._count.registrations > 0) {
      // Safely archive / cancel to protect registered student records
      const cancelled = await prisma.workshop.update({
        where: { id },
        data: { status: WorkshopStatus.CANCELLED },
      });
      return {
        message: 'Workshop has existing student registrations and was safely marked as CANCELLED.',
        workshop: cancelled,
      };
    }

    await prisma.workshop.delete({ where: { id } });
    return { message: 'Workshop deleted successfully.' };
  }

  /**
   * Register for a workshop (Concurrency-Safe Transaction).
   * Prevents overbooking, checks duplicate phone registration, and returns meetingLink on success.
   */
  public async registerWorkshop(workshopIdOrSlug: string, input: RegisterWorkshopInput, user?: AuthUser) {
    const normalizedPhone = normalizeBdPhone(input.phone);
    const trimmedEmail = input.email ? input.email.trim() : null;
    const trimmedName = input.fullName.trim();

    return prisma.$transaction(async (tx) => {
      // 1. Find workshop
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workshopIdOrSlug);
      const workshop = await tx.workshop.findFirst({
        where: isUuid ? { id: workshopIdOrSlug } : { slug: workshopIdOrSlug },
      });

      if (!workshop) {
        throw new NotFoundError('Workshop not found.');
      }

      // 2. Check if workshop is active
      if (workshop.status === WorkshopStatus.CANCELLED) {
        throw new BadRequestError('This workshop has been cancelled.');
      }
      if (workshop.status === WorkshopStatus.COMPLETED) {
        throw new BadRequestError('This workshop has already taken place.');
      }

      // 3. Prevent duplicate registration by phone for this workshop
      const existingRegistration = await tx.workshopRegistration.findUnique({
        where: {
          workshopId_phone: {
            workshopId: workshop.id,
            phone: normalizedPhone,
          },
        },
      });

      if (existingRegistration) {
        throw new ConflictError(
          'You have already registered for this workshop with this mobile number.'
        );
      }

      // 4. Enforce capacity limit
      if (workshop.registrationLimit > 0 && workshop.registeredCount >= workshop.registrationLimit) {
        throw new BadRequestError(
          'Sorry, this workshop has reached maximum registration capacity.'
        );
      }

      // 5. Create registration record
      const registration = await tx.workshopRegistration.create({
        data: {
          workshopId: workshop.id,
          studentId: user?.id || null,
          fullName: trimmedName,
          email: trimmedEmail,
          phone: normalizedPhone,
          registrationStatus: WorkshopRegistrationStatus.REGISTERED,
        },
      });

      // 6. Safely increment registeredCount
      await tx.workshop.update({
        where: { id: workshop.id },
        data: {
          registeredCount: { increment: 1 },
        },
      });

      // 7. Return registration confirmation with meeting access details
      return {
        registrationId: registration.id,
        workshopId: workshop.id,
        workshopTitle: workshop.title,
        workshopTitleBn: workshop.titleBn,
        date: workshop.date,
        startTime: workshop.startTime,
        meetingLink: workshop.meetingLink || 'Meeting details will be sent via SMS/Email before the session.',
        message: 'Workshop registration confirmed successfully!',
      };
    });
  }

  /**
   * Get registrations for a workshop (Admin or Assigned Mentor only).
   */
  public async getWorkshopRegistrations(workshopId: string, user: AuthUser) {
    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
      include: { mentor: true },
    });

    if (!workshop) {
      throw new NotFoundError(`Workshop with ID '${workshopId}' not found.`);
    }

    await this.verifyWorkshopOwnership(workshop, user);

    const registrations = await prisma.workshopRegistration.findMany({
      where: { workshopId },
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return {
      workshop: {
        id: workshop.id,
        title: workshop.title,
        titleBn: workshop.titleBn,
        date: workshop.date,
        registrationLimit: workshop.registrationLimit,
        registeredCount: workshop.registeredCount,
      },
      registrations,
    };
  }

  /**
   * Update registration status (Admin or Assigned Mentor only).
   */
  public async updateRegistrationStatus(
    workshopId: string,
    registrationId: string,
    input: UpdateRegistrationStatusInput,
    user: AuthUser
  ) {
    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
      include: { mentor: true },
    });

    if (!workshop) {
      throw new NotFoundError('Workshop not found.');
    }

    await this.verifyWorkshopOwnership(workshop, user);

    const registration = await prisma.workshopRegistration.findUnique({
      where: { id: registrationId },
    });

    if (!registration || registration.workshopId !== workshopId) {
      throw new NotFoundError('Registration record not found for this workshop.');
    }

    return prisma.workshopRegistration.update({
      where: { id: registrationId },
      data: {
        registrationStatus: input.registrationStatus,
      },
    });
  }
}

export const workshopsService = new WorkshopsService();
