import { NextFunction, Request, Response } from 'express';

import { ApiError } from '../utils/errorHandler';

export const requireRole = (...allowed: Array<'VIEWER' | 'ANALYST' | 'ADMIN'>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError('Unauthorized', 401));
    }
    if (req.user.status !== 'ACTIVE') {
      return next(new ApiError('User is inactive', 403));
    }
    if (!allowed.includes(req.user.role)) {
      return next(new ApiError('Forbidden', 403));
    }
    return next();
  };
};
