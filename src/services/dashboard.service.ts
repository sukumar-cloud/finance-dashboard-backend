import { Prisma, RecordType } from '@prisma/client';

import prisma from '../config/prisma';

export const getSummary = async (params?: { from?: Date; to?: Date }) => {
  const dateFilter: Prisma.DateTimeFilter | undefined =
    params?.from || params?.to
      ? {
          ...(params.from && { gte: params.from }),
          ...(params.to && { lte: params.to })
        }
      : undefined;

  const baseWhere: Prisma.FinancialRecordWhereInput = {
    isDeleted: false,
    ...(dateFilter ? { date: dateFilter } : {})
  };

  const [incomeAgg, expenseAgg] = await Promise.all([
    prisma.financialRecord.aggregate({
      where: { ...baseWhere, type: RecordType.INCOME },
      _sum: { amount: true }
    }),
    prisma.financialRecord.aggregate({
      where: { ...baseWhere, type: RecordType.EXPENSE },
      _sum: { amount: true }
    })
  ]);

  const totalIncome = incomeAgg._sum.amount ?? new Prisma.Decimal(0);
  const totalExpenses = expenseAgg._sum.amount ?? new Prisma.Decimal(0);
  const netBalance = totalIncome.sub(totalExpenses);

  const byCategory = await prisma.financialRecord.groupBy({
    by: ['category', 'type'],
    where: baseWhere,
    _sum: { amount: true },
    orderBy: { category: 'asc' }
  });

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    categoryTotals: byCategory.map((x: { category: string; type: RecordType; _sum: { amount: Prisma.Decimal | null } }) => ({
      category: x.category,
      type: x.type,
      total: x._sum.amount ?? new Prisma.Decimal(0)
    }))
  };
};

export const getRecentActivity = async (limit = 10) => {
  return prisma.financialRecord.findMany({
    where: { isDeleted: false },
    orderBy: { date: 'desc' },
    take: limit
  });
};

export const getMonthlyTrends = async (monthsBack = 6) => {
  const now = new Date();
  const start = new Date(now);
  start.setMonth(now.getMonth() - (monthsBack - 1));
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const records = await prisma.financialRecord.findMany({
    where: { isDeleted: false, date: { gte: start } },
    select: { date: true, type: true, amount: true }
  });

  const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

  const buckets: Record<string, { income: Prisma.Decimal; expense: Prisma.Decimal }> = {};

  for (const r of records) {
    const key = keyOf(r.date);
    if (!buckets[key]) {
      buckets[key] = { income: new Prisma.Decimal(0), expense: new Prisma.Decimal(0) };
    }
    if (r.type === RecordType.INCOME) buckets[key].income = buckets[key].income.add(r.amount);
    else buckets[key].expense = buckets[key].expense.add(r.amount);
  }

  const trend = Object.entries(buckets)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([month, v]) => ({ month, income: v.income, expense: v.expense, net: v.income.sub(v.expense) }));

  return trend;
};
