import { Router } from 'express';
import { body } from 'express-validator';

import * as authController from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';

const router = Router();

router.post(
  '/register',
  body('email').isEmail(),
  body('password').isString().isLength({ min: 6 }),
  validate,
  authController.register
);

router.post(
  '/login',
  body('email').isEmail(),
  body('password').isString().isLength({ min: 6 }),
  validate,
  authController.login
);

router.get('/me', requireAuth, authController.me);

export default router;
