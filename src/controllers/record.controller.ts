import { NextFunction, Request, Response } from 'express';
import { Prisma, RecordType } from '@prisma/client';

import * as recordService from '../services/record.service';
import { sendSuccess } from '../utils/responseHandler';
import { ApiError } from '../utils/errorHandler';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError('Unauthorized', 401);
    }

    const { amount, type, category, date, notes } = req.body as {
      amount: string | number;
      type: RecordType;
      category: string;
      date: string;
      notes?: string;
    };

    const record = await recordService.createRecord({
      amount: new Prisma.Decimal(amount),
      type,
      category,
      date: new Date(date),
      notes,
      createdById: req.user.id
    });

    return sendSuccess(res, 201, { record });
  } catch (e) {
    return next(e);
  }
};

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, category, from, to, page = '1', limit = '10' } = req.query as {
      type?: RecordType;
      category?: string;
      from?: string;
      to?: string;
      page?: string;
      limit?: string;
    };

    let pageNum = parseInt(page, 10);
    let limitNum = parseInt(limit, 10);

    // Pagination validation and protection
    pageNum = Math.max(1, pageNum);
    limitNum = Math.max(1, Math.min(limitNum, 100));

    const result = await recordService.getRecords(
      {
        type,
        category,
        from: from ? new Date(from) : undefined,
        to: to ? new Date(to) : undefined
      },
      pageNum,
      limitNum
    );

    return sendSuccess(res, 200, result);
  } catch (e) {
    return next(e);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const record = await recordService.getRecordById(id);
    return sendSuccess(res, 200, { record });
  } catch (e) {
    return next(e);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { amount, type, category, date, notes } = req.body as {
      amount?: string | number;
      type?: RecordType;
      category?: string;
      date?: string;
      notes?: string;
    };

    const record = await recordService.updateRecord(id, {
      amount: amount === undefined ? undefined : new Prisma.Decimal(amount),
      type,
      category,
      date: date ? new Date(date) : undefined,
      notes
    });

    return sendSuccess(res, 200, { record });
  } catch (e) {
    return next(e);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await recordService.softDeleteRecord(id);
    return sendSuccess(res, 200, { deleted: true });
  } catch (e) {
    return next(e);
  }
};
