import { CorporateLeadStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { NotFoundError } from '../../errors/AppError';
import { normalizeBdPhone } from '../workshops/workshops.validator';
import {
  CorporateQueryInput,
  CreateCorporateLeadInput,
  UpdateCorporateLeadInput,
} from './corporate.validator';

export class CorporateService {
  /**
   * Submit a corporate lead or training inquiry (Public).
   */
  public async createLead(input: CreateCorporateLeadInput) {
    const normalizedPhone = normalizeBdPhone(input.phone);
    const trimmedEmail = input.email ? input.email.trim() : null;
    const trimmedCompany = input.companyName ? input.companyName.trim() : null;
    const trimmedReqs = input.requirements ? input.requirements.trim() : null;

    const lead = await prisma.corporateLead.create({
      data: {
        name: input.name.trim(),
        phone: normalizedPhone,
        email: trimmedEmail,
        companyName: trimmedCompany,
        teamSize: input.teamSize || null,
        requirements: trimmedReqs,
        courseId: input.courseId || null,
        workshopId: input.workshopId || null,
        status: CorporateLeadStatus.NEW,
      },
    });

    return {
      leadId: lead.id,
      name: lead.name,
      companyName: lead.companyName,
      message: 'Thank you! Your corporate inquiry has been received. Our team will contact you shortly.',
    };
  }

  /**
   * Get all corporate leads (Admin / Super Admin only).
   */
  public async getLeads(query: CorporateQueryInput) {
    const { page, limit, status, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.CorporateLeadWhereInput = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { companyName: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { requirements: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [total, leads] = await Promise.all([
      prisma.corporateLead.count({ where }),
      prisma.corporateLead.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          course: {
            select: { id: true, title: true, titleBn: true, slug: true },
          },
          workshop: {
            select: { id: true, title: true, titleBn: true, slug: true },
          },
        },
      }),
    ]);

    return {
      leads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Get single lead by ID (Admin only).
   */
  public async getLeadById(id: string) {
    const lead = await prisma.corporateLead.findUnique({
      where: { id },
      include: {
        course: { select: { id: true, title: true, titleBn: true, slug: true } },
        workshop: { select: { id: true, title: true, titleBn: true, slug: true } },
      },
    });

    if (!lead) {
      throw new NotFoundError(`Corporate lead with ID '${id}' not found.`);
    }

    return lead;
  }

  /**
   * Update lead status and follow-up notes (Admin only).
   */
  public async updateLead(id: string, input: UpdateCorporateLeadInput) {
    const existing = await prisma.corporateLead.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError(`Corporate lead with ID '${id}' not found.`);
    }

    return prisma.corporateLead.update({
      where: { id },
      data: {
        ...(input.status && { status: input.status }),
        ...(input.notes !== undefined && { notes: input.notes }),
        ...(input.companyName && { companyName: input.companyName.trim() }),
        ...(input.teamSize !== undefined && { teamSize: input.teamSize }),
      },
    });
  }

  /**
   * Delete lead (Admin only).
   */
  public async deleteLead(id: string) {
    const existing = await prisma.corporateLead.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError(`Corporate lead with ID '${id}' not found.`);
    }

    await prisma.corporateLead.delete({ where: { id } });
    return { message: 'Corporate lead deleted successfully.' };
  }
}

export const corporateService = new CorporateService();

