// ========================================================
// KhanAcademy Backend - Data Records & Management Service
// Data Records & Management Center
// ========================================================

import bcrypt from 'bcryptjs';
import { prisma } from '../../config/database';
import { AppError } from '../../errors/AppError';
import { HttpStatus } from '../../constants/httpStatusCodes';
import { auditService } from '../audit/audit.service';
import {
  type RecordQueryInput,
  type SupportedEntity,
  SUPPORTED_ENTITIES,
  createUserRecordSchema,
  updateUserRecordSchema,
  createInstructorRecordSchema,
  updateInstructorRecordSchema,
  createCourseRecordSchema,
  updateCourseRecordSchema,
  createBatchRecordSchema,
  updateBatchRecordSchema,
  createEnrollmentRecordSchema,
  updateEnrollmentRecordSchema,
  updatePaymentRecordSchema,
  createWorkshopRecordSchema,
  updateWorkshopRecordSchema,
  createTestimonialRecordSchema,
  updateTestimonialRecordSchema,
  createCorporateLeadRecordSchema,
  updateCorporateLeadRecordSchema,
  createCategoryRecordSchema,
  updateCategoryRecordSchema,
} from './records.validator';

export class AdminRecordsService {
  /**
   * Returns aggregated database statistics across all primary models.
   */
  async getDatabaseStats() {
    const [
      totalUsers,
      totalStudents,
      totalInstructors,
      totalCourses,
      totalBatches,
      totalEnrollments,
      totalPayments,
      totalWorkshops,
      totalTestimonials,
      totalLeads,
      totalCategories,
      totalAuditLogs,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { role: 'STUDENT', deletedAt: null } }),
      prisma.instructor.count({ where: { deletedAt: null } }),
      prisma.course.count({ where: { deletedAt: null } }),
      prisma.batch.count(),
      prisma.enrollment.count(),
      prisma.payment.count(),
      prisma.workshop.count({ where: { deletedAt: null } }),
      prisma.testimonial.count({ where: { deletedAt: null } }),
      prisma.corporateLead.count(),
      prisma.category.count({ where: { deletedAt: null } }),
      prisma.auditLog.count(),
    ]);

    const totalRecords =
      totalUsers +
      totalInstructors +
      totalCourses +
      totalBatches +
      totalEnrollments +
      totalPayments +
      totalWorkshops +
      totalTestimonials +
      totalLeads +
      totalCategories;

    return {
      overview: {
        totalRecords,
        totalAuditLogs,
        generatedAt: new Date().toISOString(),
      },
      models: {
        users: { total: totalUsers, students: totalStudents },
        instructors: { total: totalInstructors },
        courses: { total: totalCourses },
        batches: { total: totalBatches },
        enrollments: { total: totalEnrollments },
        payments: { total: totalPayments },
        workshops: { total: totalWorkshops },
        testimonials: { total: totalTestimonials },
        leads: { total: totalLeads },
        categories: { total: totalCategories },
      },
    };
  }

  /**
   * Retrieves paginated, sorted, and filtered records for any supported entity.
   */
  async getRecords(entity: string, query: RecordQueryInput) {
    this.assertValidEntity(entity);
    const { page, limit, search, status, sortBy, sortOrder, includeDeleted, role } = query;
    const skip = (page - 1) * limit;
    const take = limit;

    let records: any[] = [];
    let total = 0;

    switch (entity) {
      case 'users': {
        const where: any = {};
        if (!includeDeleted) where.deletedAt = null;
        if (role) where.role = role;
        if (status) where.status = status;
        if (search) {
          where.OR = [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.user.findMany({
            where,
            skip,
            take,
            orderBy,
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              role: true,
              status: true,
              profileImage: true,
              emailVerified: true,
              deletedAt: true,
              createdAt: true,
              updatedAt: true,
              _count: {
                select: {
                  enrollments: true,
                  payments: true,
                },
              },
            },
          }),
          prisma.user.count({ where }),
        ]);
        break;
      }

      case 'instructors': {
        const where: any = {};
        if (!includeDeleted) where.deletedAt = null;
        if (status !== undefined) where.isActive = status === 'true' || status === 'ACTIVE';
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { nameBn: { contains: search, mode: 'insensitive' } },
            { designation: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { sortOrder: 'asc' };
        [records, total] = await Promise.all([
          prisma.instructor.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              user: { select: { email: true, phone: true } },
              _count: { select: { courses: true, workshops: true } },
            },
          }),
          prisma.instructor.count({ where }),
        ]);
        break;
      }

      case 'courses': {
        const where: any = {};
        if (!includeDeleted) where.deletedAt = null;
        if (status) where.status = status;
        if (query.categoryId) where.categoryId = query.categoryId;
        if (query.instructorId) where.instructorId = query.instructorId;
        if (search) {
          where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { titleBn: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.course.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              category: { select: { id: true, name: true, slug: true } },
              instructor: { select: { id: true, name: true, designation: true } },
              _count: { select: { batches: true, enrollments: true, lessons: true } },
            },
          }),
          prisma.course.count({ where }),
        ]);
        break;
      }

      case 'batches': {
        const where: any = {};
        if (status) where.status = status;
        if (query.courseId) where.courseId = query.courseId;
        if (search) {
          where.OR = [
            { batchName: { contains: search, mode: 'insensitive' } },
            { course: { title: { contains: search, mode: 'insensitive' } } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.batch.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              course: { select: { id: true, title: true, slug: true } },
              _count: { select: { enrollments: true } },
            },
          }),
          prisma.batch.count({ where }),
        ]);
        break;
      }

      case 'enrollments': {
        const where: any = {};
        if (status) where.enrollmentStatus = status;
        if (query.courseId) where.courseId = query.courseId;
        if (search) {
          where.OR = [
            { student: { fullName: { contains: search, mode: 'insensitive' } } },
            { student: { email: { contains: search, mode: 'insensitive' } } },
            { course: { title: { contains: search, mode: 'insensitive' } } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.enrollment.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              student: { select: { id: true, fullName: true, email: true, phone: true } },
              course: { select: { id: true, title: true, slug: true, price: true } },
              batch: { select: { id: true, batchNumber: true, batchName: true } },
            },
          }),
          prisma.enrollment.count({ where }),
        ]);
        break;
      }

      case 'payments': {
        const where: any = {};
        if (status) where.paymentStatus = status;
        if (search) {
          where.OR = [
            { transactionId: { contains: search, mode: 'insensitive' } },
            { gatewayTransactionId: { contains: search, mode: 'insensitive' } },
            { student: { fullName: { contains: search, mode: 'insensitive' } } },
            { student: { email: { contains: search, mode: 'insensitive' } } },
            { course: { title: { contains: search, mode: 'insensitive' } } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.payment.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              student: { select: { id: true, fullName: true, email: true, phone: true } },
              course: { select: { id: true, title: true, slug: true } },
              enrollment: { select: { id: true, enrollmentStatus: true } },
            },
          }),
          prisma.payment.count({ where }),
        ]);
        break;
      }

      case 'workshops': {
        const where: any = {};
        if (!includeDeleted) where.deletedAt = null;
        if (status) where.status = status;
        if (search) {
          where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { titleBn: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { date: 'desc' };
        [records, total] = await Promise.all([
          prisma.workshop.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              mentor: { select: { id: true, name: true, designation: true } },
              _count: { select: { registrations: true } },
            },
          }),
          prisma.workshop.count({ where }),
        ]);
        break;
      }

      case 'testimonials': {
        const where: any = {};
        if (!includeDeleted) where.deletedAt = null;
        if (status !== undefined) where.isApproved = status === 'true' || status === 'APPROVED';
        if (search) {
          where.OR = [
            { studentName: { contains: search, mode: 'insensitive' } },
            { designation: { contains: search, mode: 'insensitive' } },
            { testimonial: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.testimonial.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              course: { select: { id: true, title: true, slug: true } },
            },
          }),
          prisma.testimonial.count({ where }),
        ]);
        break;
      }

      case 'leads': {
        const where: any = {};
        if (status) where.status = status;
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { companyName: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' };
        [records, total] = await Promise.all([
          prisma.corporateLead.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              course: { select: { id: true, title: true } },
              workshop: { select: { id: true, title: true } },
            },
          }),
          prisma.corporateLead.count({ where }),
        ]);
        break;
      }

      case 'categories': {
        const where: any = {};
        if (!includeDeleted) where.deletedAt = null;
        if (status !== undefined) where.isActive = status === 'true' || status === 'ACTIVE';
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { nameBn: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
          ];
        }

        const orderBy: any = sortBy ? { [sortBy]: sortOrder } : { sortOrder: 'asc' };
        [records, total] = await Promise.all([
          prisma.category.findMany({
            where,
            skip,
            take,
            orderBy,
            include: {
              _count: { select: { courses: true } },
            },
          }),
          prisma.category.count({ where }),
        ]);
        break;
      }
    }

    return {
      records,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Retrieves single record with deep relationships.
   */
  async getRecordById(entity: string, id: string) {
    this.assertValidEntity(entity);
    let record: any = null;

    switch (entity) {
      case 'users':
        record = await prisma.user.findUnique({
          where: { id },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            profileImage: true,
            emailVerified: true,
            deletedAt: true,
            createdAt: true,
            updatedAt: true,
            enrollments: {
              include: { course: { select: { id: true, title: true, slug: true } } },
            },
            payments: {
              take: 5,
              orderBy: { createdAt: 'desc' },
            },
            instructorProfile: true,
          },
        });
        break;

      case 'instructors':
        record = await prisma.instructor.findUnique({
          where: { id },
          include: {
            user: { select: { id: true, fullName: true, email: true, phone: true } },
            courses: { select: { id: true, title: true, status: true, enrolledCount: true } },
            workshops: { select: { id: true, title: true, date: true, status: true } },
          },
        });
        break;

      case 'courses':
        record = await prisma.course.findUnique({
          where: { id },
          include: {
            category: true,
            instructor: true,
            batches: true,
            lessons: { orderBy: { order: 'asc' } },
            _count: { select: { enrollments: true, payments: true, testimonials: true } },
          },
        });
        break;

      case 'batches':
        record = await prisma.batch.findUnique({
          where: { id },
          include: {
            course: true,
            enrollments: {
              include: { student: { select: { id: true, fullName: true, email: true } } },
            },
          },
        });
        break;

      case 'enrollments':
        record = await prisma.enrollment.findUnique({
          where: { id },
          include: {
            student: { select: { id: true, fullName: true, email: true, phone: true } },
            course: true,
            batch: true,
            payments: true,
          },
        });
        break;

      case 'payments':
        record = await prisma.payment.findUnique({
          where: { id },
          include: {
            student: { select: { id: true, fullName: true, email: true, phone: true } },
            course: true,
            enrollment: true,
          },
        });
        break;

      case 'workshops':
        record = await prisma.workshop.findUnique({
          where: { id },
          include: {
            mentor: true,
            registrations: {
              take: 50,
              orderBy: { createdAt: 'desc' },
            },
          },
        });
        break;

      case 'testimonials':
        record = await prisma.testimonial.findUnique({
          where: { id },
          include: { course: true },
        });
        break;

      case 'leads':
        record = await prisma.corporateLead.findUnique({
          where: { id },
          include: { course: true, workshop: true },
        });
        break;

      case 'categories':
        record = await prisma.category.findUnique({
          where: { id },
          include: {
            courses: { select: { id: true, title: true, slug: true, status: true } },
          },
        });
        break;
    }

    if (!record) {
      throw new AppError(`Record with ID '${id}' not found in ${entity}`, HttpStatus.NOT_FOUND);
    }

    return record;
  }

  /**
   * Creates a new record in PostgreSQL and logs the action in audit trail.
   */
  async createRecord(entity: string, body: any, user: any, ip?: string, userAgent?: string) {
    this.assertValidEntity(entity);
    let created: any = null;

    switch (entity) {
      case 'users': {
        const validated = createUserRecordSchema.parse(body);
        const existing = await prisma.user.findFirst({
          where: {
            OR: [
              { email: validated.email },
              ...(validated.phone ? [{ phone: validated.phone }] : []),
            ],
          },
        });

        if (existing) {
          throw new AppError('A user with this email or phone already exists', HttpStatus.CONFLICT);
        }

        const passwordHash = await bcrypt.hash(validated.password, 10);
        created = await prisma.user.create({
          data: {
            fullName: validated.fullName,
            email: validated.email,
            phone: validated.phone || null,
            passwordHash,
            role: validated.role,
            status: validated.status,
            profileImage: validated.profileImage || null,
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            profileImage: true,
            createdAt: true,
          },
        });
        break;
      }

      case 'instructors': {
        const validated = createInstructorRecordSchema.parse(body);
        created = await prisma.instructor.create({ data: validated as any });
        break;
      }

      case 'courses': {
        const validated = createCourseRecordSchema.parse(body);
        const slug =
          validated.slug ||
          validated.title
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-') +
            '-' +
            Date.now().toString(36);

        created = await prisma.course.create({
          data: {
            ...validated,
            slug,
          } as any,
        });
        break;
      }

      case 'batches': {
        const validated = createBatchRecordSchema.parse(body);
        created = await prisma.batch.create({
          data: {
            ...validated,
            startDate: validated.startDate ? new Date(validated.startDate) : null,
            endDate: validated.endDate ? new Date(validated.endDate) : null,
          } as any,
        });
        break;
      }

      case 'enrollments': {
        const validated = createEnrollmentRecordSchema.parse(body);
        const existing = await prisma.enrollment.findUnique({
          where: {
            studentId_courseId: {
              studentId: validated.studentId,
              courseId: validated.courseId,
            },
          },
        });

        if (existing) {
          throw new AppError('Student is already enrolled in this course', HttpStatus.CONFLICT);
        }

        created = await prisma.enrollment.create({ data: validated as any });
        break;
      }

      case 'workshops': {
        const validated = createWorkshopRecordSchema.parse(body);
        const slug =
          validated.slug ||
          validated.title
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-') +
            '-' +
            Date.now().toString(36);

        created = await prisma.workshop.create({
          data: {
            ...validated,
            slug,
            date: new Date(validated.date),
          } as any,
        });
        break;
      }

      case 'testimonials': {
        const validated = createTestimonialRecordSchema.parse(body);
        created = await prisma.testimonial.create({ data: validated as any });
        break;
      }

      case 'leads': {
        const validated = createCorporateLeadRecordSchema.parse(body);
        created = await prisma.corporateLead.create({ data: validated as any });
        break;
      }

      case 'categories': {
        const validated = createCategoryRecordSchema.parse(body);
        const slug =
          validated.slug ||
          validated.name
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-') +
            '-' +
            Date.now().toString(36);

        created = await prisma.category.create({
          data: {
            ...validated,
            slug,
          } as any,
        });
        break;
      }

      default:
        throw new AppError(`Direct creation of ${entity} is not supported`, HttpStatus.BAD_REQUEST);
    }

    await auditService.logAction({
      userId: user?.id,
      userEmail: user?.email,
      userRole: user?.role,
      action: 'CREATE',
      entity,
      entityId: created.id,
      details: { summary: `Created new record in ${entity}` },
      ipAddress: ip,
      userAgent,
    });

    return created;
  }

  /**
   * Updates an existing record with financial & dependency safeguards.
   */
  async updateRecord(
    entity: string,
    id: string,
    body: any,
    user: any,
    ip?: string,
    userAgent?: string
  ) {
    this.assertValidEntity(entity);
    let updated: any = null;

    switch (entity) {
      case 'users': {
        const validated = updateUserRecordSchema.parse(body);
        updated = await prisma.user.update({
          where: { id },
          data: validated,
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            updatedAt: true,
          },
        });
        break;
      }

      case 'instructors': {
        const validated = updateInstructorRecordSchema.parse(body);
        updated = await prisma.instructor.update({ where: { id }, data: validated as any });
        break;
      }

      case 'courses': {
        const validated = updateCourseRecordSchema.parse(body);
        updated = await prisma.course.update({ where: { id }, data: validated as any });
        break;
      }

      case 'batches': {
        const validated = updateBatchRecordSchema.parse(body);
        const data: any = { ...validated };
        if (validated.startDate) data.startDate = new Date(validated.startDate);
        if (validated.endDate) data.endDate = new Date(validated.endDate);
        updated = await prisma.batch.update({ where: { id }, data });
        break;
      }

      case 'enrollments': {
        const validated = updateEnrollmentRecordSchema.parse(body);
        updated = await prisma.enrollment.update({ where: { id }, data: validated as any });
        break;
      }

      case 'payments': {
        const validated = updatePaymentRecordSchema.parse(body);
        const existing = await prisma.payment.findUnique({ where: { id } });
        if (!existing) {
          throw new AppError('Payment record not found', HttpStatus.NOT_FOUND);
        }

        // Financial immutability check
        if (existing.paymentStatus === 'COMPLETED' && validated.paymentStatus && validated.paymentStatus !== 'COMPLETED') {
          throw new AppError(
            'Cannot revert or alter a COMPLETED financial transaction status directly.',
            HttpStatus.FORBIDDEN
          );
        }

        updated = await prisma.payment.update({
          where: { id },
          data: {
            ...validated,
            verifiedBy: user?.id,
            verifiedAt: new Date(),
          },
        });
        break;
      }

      case 'workshops': {
        const validated = updateWorkshopRecordSchema.parse(body);
        const data: any = { ...validated };
        if (validated.date) data.date = new Date(validated.date);
        updated = await prisma.workshop.update({ where: { id }, data });
        break;
      }

      case 'testimonials': {
        const validated = updateTestimonialRecordSchema.parse(body);
        updated = await prisma.testimonial.update({ where: { id }, data: validated as any });
        break;
      }

      case 'leads': {
        const validated = updateCorporateLeadRecordSchema.parse(body);
        updated = await prisma.corporateLead.update({ where: { id }, data: validated as any });
        break;
      }

      case 'categories': {
        const validated = updateCategoryRecordSchema.parse(body);
        updated = await prisma.category.update({ where: { id }, data: validated as any });
        break;
      }
    }

    await auditService.logAction({
      userId: user?.id,
      userEmail: user?.email,
      userRole: user?.role,
      action: 'UPDATE',
      entity,
      entityId: id,
      details: { updatedFields: Object.keys(body) },
      ipAddress: ip,
      userAgent,
    });

    return updated;
  }

  /**
   * Deletes or soft-deletes a record with relational dependency validation.
   */
  async deleteRecord(entity: string, id: string, user: any, ip?: string, userAgent?: string) {
    this.assertValidEntity(entity);

    // Hard protection for payments
    if (entity === 'payments') {
      const payment = await prisma.payment.findUnique({ where: { id } });
      if (!payment) throw new AppError('Payment not found', HttpStatus.NOT_FOUND);
      if (payment.paymentStatus === 'COMPLETED') {
        throw new AppError(
          'Completed financial payment records are strictly immutable and cannot be deleted.',
          HttpStatus.FORBIDDEN
        );
      }
      await prisma.payment.delete({ where: { id } });
      await auditService.logAction({
        userId: user?.id,
        userEmail: user?.email,
        userRole: user?.role,
        action: 'DELETE',
        entity: 'payments',
        entityId: id,
        details: { note: 'Deleted incomplete payment' },
        ipAddress: ip,
        userAgent,
      });
      return { success: true, message: 'Incomplete payment record removed' };
    }

    // Soft delete models
    const softDeleteEntities = ['users', 'instructors', 'courses', 'workshops', 'testimonials', 'categories'];
    if (softDeleteEntities.includes(entity)) {
      // Check dependencies
      if (entity === 'users') {
        const activeEnrollments = await prisma.enrollment.count({
          where: { studentId: id, enrollmentStatus: 'ACTIVE' },
        });
        if (activeEnrollments > 0) {
          throw new AppError(
            `User has ${activeEnrollments} active course enrollments. Archive not permitted.`,
            HttpStatus.CONFLICT
          );
        }
      }

      if (entity === 'courses') {
        const activeEnrollments = await prisma.enrollment.count({
          where: { courseId: id, enrollmentStatus: 'ACTIVE' },
        });
        if (activeEnrollments > 0) {
          throw new AppError(
            `Course has ${activeEnrollments} active enrollments. Course cannot be deleted.`,
            HttpStatus.CONFLICT
          );
        }
      }

      const client = (prisma as any)[this.getModelName(entity)];
      await client.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await auditService.logAction({
        userId: user?.id,
        userEmail: user?.email,
        userRole: user?.role,
        action: 'DELETE',
        entity,
        entityId: id,
        details: { type: 'SOFT_DELETE' },
        ipAddress: ip,
        userAgent,
      });

      return { success: true, message: `Record archived successfully (Soft Deleted)` };
    }

    // Direct deletion for transient models (batches, leads)
    const client = (prisma as any)[this.getModelName(entity)];
    await client.delete({ where: { id } });

    await auditService.logAction({
      userId: user?.id,
      userEmail: user?.email,
      userRole: user?.role,
      action: 'DELETE',
      entity,
      entityId: id,
      details: { type: 'HARD_DELETE' },
      ipAddress: ip,
      userAgent,
    });

    return { success: true, message: 'Record deleted successfully' };
  }

  /**
   * Restores a soft-deleted record.
   */
  async restoreRecord(entity: string, id: string, user: any, ip?: string, userAgent?: string) {
    this.assertValidEntity(entity);
    const softDeleteEntities = ['users', 'instructors', 'courses', 'workshops', 'testimonials', 'categories'];
    if (!softDeleteEntities.includes(entity)) {
      throw new AppError(`Entity ${entity} does not support restoration`, HttpStatus.BAD_REQUEST);
    }

    const client = (prisma as any)[this.getModelName(entity)];
    const restored = await client.update({
      where: { id },
      data: { deletedAt: null },
    });

    await auditService.logAction({
      userId: user?.id,
      userEmail: user?.email,
      userRole: user?.role,
      action: 'RESTORE',
      entity,
      entityId: id,
      ipAddress: ip,
      userAgent,
    });

    return restored;
  }

  /**
   * Generates formatted CSV stream/string of filtered records.
   */
  async exportCsv(entity: string, query: RecordQueryInput) {
    const result = await this.getRecords(entity, { ...query, limit: 1000 });
    const records = result.records;

    if (records.length === 0) {
      return 'No records found\n';
    }

    // Extract headers
    const sample = records[0];
    const keys = Object.keys(sample).filter(
      (k) => typeof sample[k] !== 'object' || sample[k] === null
    );

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '';
      const str = String(val).replace(/"/g, '""');
      return str.includes(',') || str.includes('"') || str.includes('\n') ? `"${str}"` : str;
    };

    const headerLine = keys.map(escapeCsv).join(',');
    const dataLines = records.map((row) => keys.map((k) => escapeCsv(row[k])).join(','));

    return [headerLine, ...dataLines].join('\n');
  }

  private assertValidEntity(entity: string) {
    if (!SUPPORTED_ENTITIES.includes(entity as SupportedEntity)) {
      throw new AppError(
        `Invalid entity '${entity}'. Supported: ${SUPPORTED_ENTITIES.join(', ')}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  private getModelName(entity: string): string {
    const map: Record<string, string> = {
      users: 'user',
      instructors: 'instructor',
      courses: 'course',
      batches: 'batch',
      enrollments: 'enrollment',
      payments: 'payment',
      workshops: 'workshop',
      testimonials: 'testimonial',
      leads: 'corporateLead',
      categories: 'category',
    };
    return map[entity] || entity;
  }
}

export const adminRecordsService = new AdminRecordsService();
