import { Router } from 'express';
import { Role } from '@prisma/client';
import { categoriesController } from './categories.controller';
import { validateRequest } from '../../middlewares/validateRequest';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles } from '../../middlewares/authorize';
import { createCategorySchema, updateCategorySchema } from './categories.validator';

const router = Router();

// Public Category Endpoints
router.get('/', categoriesController.getCategories);
router.get('/:slug', categoriesController.getCategoryBySlug);

// Admin Category Endpoints
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(createCategorySchema),
  categoriesController.createCategory
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  validateRequest(updateCategorySchema),
  categoriesController.updateCategory
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.SUPER_ADMIN, Role.ADMIN),
  categoriesController.deleteCategory
);

export const categoryRoutes = router;

