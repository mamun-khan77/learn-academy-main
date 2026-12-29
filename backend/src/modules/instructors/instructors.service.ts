import { prisma } from '../../config/database';
import { NotFoundError } from '../../errors/AppError';
import { CreateInstructorInput, UpdateInstructorInput } from './instructors.validator';

export class InstructorsService {
  public async getAllInstructors(includeInactive = false) {
    return prisma.instructor.findMany({
      where: includeInactive ? undefined : { isActive: true },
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
    if (!instructor) throw new NotFoundError('Instructor not found.');
    return instructor;
  }

  public async createInstructor(input: CreateInstructorInput) {
    return prisma.instructor.create({ data: input as any });
  }

  public async updateInstructor(id: string, input: UpdateInstructorInput) {
    const existing = await prisma.instructor.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Instructor not found.');

    return prisma.instructor.update({
      where: { id },
      data: input as any,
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

