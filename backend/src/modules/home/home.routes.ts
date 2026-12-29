import { Router } from 'express';
import { homeController } from './home.controller';

const router = Router();

// Public Homepage Aggregator Endpoint
router.get('/', homeController.getHomepageData);

export const homeRoutes = router;

