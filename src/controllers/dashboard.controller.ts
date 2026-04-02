import { NextFunction, Request, Response } from 'express';

import * as dashboardService from '../services/dashboard.service';
import { sendSuccess } from '../utils/responseHandler';

export const summary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { from, to } = req.query as { from?: string; to?: string };
    const data = await dashboardService.getSummary({
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined
    });
    return sendSuccess(res, 200, data);
  } catch (e) {
    return next(e);
  }
};

export const recent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const data = await dashboardService.getRecentActivity(limit);
    return sendSuccess(res, 200, { records: data });
  } catch (e) {
    return next(e);
  }
};

export const trends = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const monthsBack = req.query.monthsBack ? Number(req.query.monthsBack) : 6;
    const data = await dashboardService.getMonthlyTrends(monthsBack);
    return sendSuccess(res, 200, { trend: data });
  } catch (e) {
    return next(e);
  }
};
