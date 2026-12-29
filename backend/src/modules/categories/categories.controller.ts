import { Request, Response, NextFunction } from 'express';
import { categoriesService } from './categories.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class CategoriesController {
  public async getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      const categories = await categoriesService.getAllCategories(includeInactive);
      sendSuccess(res, categories, 'Categories retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  public async getCategoryBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await categoriesService.getCategoryBySlug(req.params.slug);
      sendSuccess(res, category, 'Category details retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  public async createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await categoriesService.createCategory(req.body);
      sendSuccess(res, category, 'Category created successfully', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  public async updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await categoriesService.updateCategory(req.params.id, req.body);
      sendSuccess(res, category, 'Category updated successfully');
    } catch (err) {
      next(err);
    }
  }

  public async deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await categoriesService.deleteCategory(req.params.id);
      sendSuccess(res, null, result.message);
    } catch (err) {
      next(err);
    }
  }
}

export const categoriesController = new CategoriesController();

