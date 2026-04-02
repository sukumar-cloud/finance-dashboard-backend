import { Router } from 'express';
import { body, query } from 'express-validator';
import { RecordType } from '@prisma/client';

import * as recordController from '../controllers/record.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';

const router = Router();

router.use(requireAuth, requireRole('VIEWER', 'ANALYST', 'ADMIN'));

router.get(
  '/',
  query('type').optional().isIn(Object.values(RecordType)),
  query('category').optional().isString(),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  validate,
  recordController.list
);

router.get('/:id', recordController.getById);

router.post(
  '/',
  requireRole('ADMIN'),
  body('amount').exists(),
  body('type').isIn(Object.values(RecordType)),
  body('category').isString().notEmpty(),
  body('date').isISO8601(),
  body('notes').optional().isString(),
  validate,
  recordController.create
);

router.patch(
  '/:id',
  requireRole('ADMIN'),
  body('amount').optional(),
  body('type').optional().isIn(Object.values(RecordType)),
  body('category').optional().isString(),
  body('date').optional().isISO8601(),
  body('notes').optional().isString(),
  validate,
  recordController.update
);

router.delete('/:id', requireRole('ADMIN'), recordController.remove);

export default router;
