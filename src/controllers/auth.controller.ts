import { Request, Response, NextFunction } from 'express';

import * as authService from '../services/auth.service';
import { sendSuccess } from '../utils/responseHandler';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await authService.registerFirstAdmin(email, password);
    return sendSuccess(res, 201, result);
  } catch (e) {
    return next(e);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await authService.login(email, password);
    return sendSuccess(res, 200, result);
  } catch (e) {
    return next(e);
  }
};

export const me = async (req: Request, res: Response) => {
  return sendSuccess(res, 200, { user: req.user });
};
