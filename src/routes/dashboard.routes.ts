import { Router } from 'express';
import { query } from 'express-validator';

import * as dashboardController from '../controllers/dashboard.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';

const router = Router();

router.use(requireAuth, requireRole('VIEWER', 'ANALYST', 'ADMIN'));

router.get(
  '/summary',
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  validate,
  dashboardController.summary
);

router.get('/recent', query('limit').optional().isInt({ min: 1, max: 100 }), validate, dashboardController.recent);
router.get('/trends', query('monthsBack').optional().isInt({ min: 1, max: 24 }), validate, dashboardController.trends);

export default router;
