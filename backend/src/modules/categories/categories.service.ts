import { prisma } from '../../config/database';
import { ConflictError, NotFoundError } from '../../errors/AppError';
import { CreateCategoryInput, UpdateCategoryInput } from './categories.validator';

export class CategoriesService {
  public async getAllCategories(includeInactive = false) {
    return prisma.category.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { courses: true },
        },
      },
    });
  }

  public async getCategoryBySlug(slug: string) {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        courses: {
          where: { status: 'PUBLISHED' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!category) throw new NotFoundError(`Category with slug '${slug}' not found.`);
    return category;
  }

  public async createCategory(input: CreateCategoryInput) {
    const existing = await prisma.category.findUnique({ where: { slug: input.slug } });
    if (existing) throw new ConflictError(`Category with slug '${input.slug}' already exists.`);
    return prisma.category.create({ data: input });
  }

  public async updateCategory(id: string, input: UpdateCategoryInput) {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundError('Category not found.');

    if (input.slug && input.slug !== category.slug) {
      const slugExists = await prisma.category.findUnique({ where: { slug: input.slug } });
      if (slugExists) throw new ConflictError(`Category slug '${input.slug}' is already taken.`);
    }

    return prisma.category.update({
      where: { id },
      data: input,
    });
  }

  public async deleteCategory(id: string) {
    const count = await prisma.course.count({ where: { categoryId: id } });
    if (count > 0) {
      // Soft-deactivate if courses are linked to prevent data loss
      await prisma.category.update({ where: { id }, data: { isActive: false } });
      return { message: `Category has ${count} linked course(s) and has been deactivated.` };
    }
    await prisma.category.delete({ where: { id } });
    return { message: 'Category deleted successfully.' };
  }
}

export const categoriesService = new CategoriesService();

