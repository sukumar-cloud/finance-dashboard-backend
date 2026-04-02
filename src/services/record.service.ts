import { Prisma, RecordType } from '@prisma/client';

import prisma from '../config/prisma';
import { ApiError } from '../utils/errorHandler';

export type RecordFilters = {
  type?: RecordType;
  category?: string;
  from?: Date;
  to?: Date;
};

export const createRecord = async (input: {
  amount: Prisma.Decimal;
  type: RecordType;
  category: string;
  date: Date;
  notes?: string;
  createdById: string;
}) => {
  return prisma.financialRecord.create({
    data: {
      amount: input.amount,
      type: input.type,
      category: input.category,
      date: input.date,
      notes: input.notes,
      createdById: input.createdById
    }
  });
};

export const getRecordById = async (id: string) => {
  const rec = await prisma.financialRecord.findFirst({ where: { id, isDeleted: false } });
  if (!rec) {
    throw new ApiError('Record not found', 404);
  }
  return rec;
};

export const getRecords = async (filters: RecordFilters, page = 1, limit = 10) => {
  try {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), 100);

    const where: Prisma.FinancialRecordWhereInput = {
      isDeleted: false,
      type: filters.type,
      category: filters.category,
      date: filters.from || filters.to
        ? {
            ...(filters.from && { gte: filters.from }),
            ...(filters.to && { lte: filters.to })
          }
        : undefined
    };

    const [records, total] = await Promise.all([
      prisma.financialRecord.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit
      }),
      prisma.financialRecord.count({ where })
    ]);

    return {
      records,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        pages: Math.ceil(total / safeLimit)
      }
    };
  } catch (error) {
    throw new ApiError('Failed to fetch records', 500);
  }
};

export const updateRecord = async (id: string, data: Partial<{ amount: Prisma.Decimal; type: RecordType; category: string; date: Date; notes?: string }>) => {
  const existing = await prisma.financialRecord.findFirst({ where: { id, isDeleted: false } });
  if (!existing) {
    throw new ApiError('Record not found', 404);
  }

  return prisma.financialRecord.update({ where: { id }, data });
};

export const softDeleteRecord = async (id: string) => {
  const existing = await prisma.financialRecord.findFirst({ where: { id, isDeleted: false } });
  if (!existing) {
    throw new ApiError('Record not found', 404);
  }

  return prisma.financialRecord.update({ where: { id }, data: { isDeleted: true } });
};
