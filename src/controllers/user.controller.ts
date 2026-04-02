import { NextFunction, Request, Response } from 'express';
import { UserRole, UserStatus } from '@prisma/client';
import type { Prisma } from '@prisma/client';

import * as userService from '../services/user.service';
import { sendSuccess } from '../utils/responseHandler';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userService.listUsers();
    return sendSuccess(res, 200, { users });
  } catch (e) {
    return next(e);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, role } = req.body as { email: string; password: string; role: UserRole };
    const user = await userService.createUser(email, password, role);
    return sendSuccess(res, 201, { user });
  } catch (e) {
    return next(e);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { email, role } = req.body as { email?: string; role?: UserRole };
    const user = await userService.updateUser(id, { email, role });
    return sendSuccess(res, 200, { user });
  } catch (e) {
    return next(e);
  }
};

export const setStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: UserStatus };
    const user = await userService.setUserStatus(id, status);
    return sendSuccess(res, 200, { user });
  } catch (e) {
    return next(e);
  }
};
