import { Router } from 'express';
import { body } from 'express-validator';
import { UserRole, UserStatus } from '@prisma/client';

import * as userController from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/', userController.list);

router.post(
  '/',
  body('email').isEmail(),
  body('password').isString().isLength({ min: 6 }),
  body('role').isIn(Object.values(UserRole)),
  validate,
  userController.create
);

router.patch(
  '/:id',
  body('email').optional().isEmail(),
  body('role').optional().isIn(Object.values(UserRole)),
  validate,
  userController.update
);

router.patch(
  '/:id/status',
  body('status').isIn(Object.values(UserStatus)),
  validate,
  userController.setStatus
);

export default router;
