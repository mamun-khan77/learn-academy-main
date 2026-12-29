import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { NotFoundError } from '../../errors/AppError';
import {
  CreateTestimonialInput,
  TestimonialQueryInput,
  UpdateTestimonialInput,
} from './testimonials.validator';

export class TestimonialsService {
  /**
   * Get approved testimonials for public display.
   */
  public async getApprovedTestimonials(query: TestimonialQueryInput) {
    const { page, limit, courseId, isFeatured, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.TestimonialWhereInput = {
      isApproved: true, // STRICT: Only approved testimonials are public
      ...(courseId && { courseId }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(search && {
        OR: [
          { studentName: { contains: search, mode: 'insensitive' } },
          { designation: { contains: search, mode: 'insensitive' } },
          { testimonial: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [total, testimonials] = await Promise.all([
      prisma.testimonial.count({ where }),
      prisma.testimonial.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        include: {
          course: {
            select: { id: true, title: true, titleBn: true, slug: true },
          },
        },
      }),
    ]);

    return {
      testimonials,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Admin: Get all testimonials including unapproved ones.
   */
  public async getAllTestimonialsAdmin(query: TestimonialQueryInput) {
    const { page, limit, courseId, isFeatured, isApproved, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.TestimonialWhereInput = {
      ...(isApproved !== undefined && { isApproved }),
      ...(courseId && { courseId }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(search && {
        OR: [
          { studentName: { contains: search, mode: 'insensitive' } },
          { designation: { contains: search, mode: 'insensitive' } },
          { testimonial: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [total, testimonials] = await Promise.all([
      prisma.testimonial.count({ where }),
      prisma.testimonial.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          course: {
            select: { id: true, title: true, titleBn: true, slug: true },
          },
        },
      }),
    ]);

    return {
      testimonials,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Submit a student testimonial (Public/Student).
   * Forced isApproved: false until reviewed by an administrator.
   */
  public async submitTestimonial(input: CreateTestimonialInput) {
    const testimonial = await prisma.testimonial.create({
      data: {
        studentName: input.studentName.trim(),
        designation: input.designation.trim(),
        designationBn: input.designationBn?.trim() || null,
        testimonial: input.testimonial.trim(),
        testimonialBn: input.testimonialBn?.trim() || null,
        profileImage: input.profileImage || null,
        courseId: input.courseId || null,
        rating: input.rating,
        isApproved: false, // Mandatory: pending admin approval
        isFeatured: false,
      },
    });

    return {
      testimonialId: testimonial.id,
      message: 'Your testimonial has been submitted for review. Thank you for your feedback!',
    };
  }

  /**
   * Admin: Update testimonial approval status.
   */
  public async setApprovalStatus(id: string, isApproved: boolean) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError(`Testimonial with ID '${id}' not found.`);
    }

    return prisma.testimonial.update({
      where: { id },
      data: { isApproved },
    });
  }

  /**
   * Admin: Toggle featured status.
   */
  public async setFeaturedStatus(id: string, isFeatured: boolean) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError(`Testimonial with ID '${id}' not found.`);
    }

    return prisma.testimonial.update({
      where: { id },
      data: { isFeatured },
    });
  }

  /**
   * Admin: Update full testimonial details.
   */
  public async updateTestimonial(id: string, input: UpdateTestimonialInput) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError(`Testimonial with ID '${id}' not found.`);
    }

    return prisma.testimonial.update({
      where: { id },
      data: {
        ...(input.studentName && { studentName: input.studentName.trim() }),
        ...(input.designation && { designation: input.designation.trim() }),
        ...(input.designationBn !== undefined && { designationBn: input.designationBn?.trim() || null }),
        ...(input.testimonial && { testimonial: input.testimonial.trim() }),
        ...(input.testimonialBn !== undefined && { testimonialBn: input.testimonialBn?.trim() || null }),
        ...(input.profileImage !== undefined && { profileImage: input.profileImage || null }),
        ...(input.courseId !== undefined && { courseId: input.courseId || null }),
        ...(input.rating !== undefined && { rating: input.rating }),
        ...(input.isApproved !== undefined && { isApproved: input.isApproved }),
        ...(input.isFeatured !== undefined && { isFeatured: input.isFeatured }),
      },
    });
  }

  /**
   * Admin: Delete testimonial.
   */
  public async deleteTestimonial(id: string) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError(`Testimonial with ID '${id}' not found.`);
    }

    await prisma.testimonial.delete({ where: { id } });
    return { message: 'Testimonial deleted successfully.' };
  }
}

export const testimonialsService = new TestimonialsService();

