import bcrypt from 'bcryptjs';
import { Prisma, UserRole, UserStatus } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

import prisma from '../config/prisma';
import { ApiError } from '../utils/errorHandler';

export const listUsers = async () => {
  try {
    return await prisma.user.findMany({
      select: { id: true, email: true, role: true, status: true, createdAt: true, updatedAt: true },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    throw new ApiError('Failed to fetch users', 500);
  }
};

export const createUser = async (email: string, password: string, role: UserRole) => {
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    return await prisma.user.create({
      data: { email, passwordHash, role, status: UserStatus.ACTIVE },
      select: { id: true, email: true, role: true, status: true, createdAt: true, updatedAt: true }
    });
  } catch (e: unknown) {
    if (e instanceof PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new ApiError('Email already exists', 409);
    }
    throw e;
  }
};

export const updateUser = async (id: string, data: { role?: UserRole; email?: string }) => {
  try {
    return await prisma.user.update({
      where: { id },
      data,
      select: { id: true, email: true, role: true, status: true, createdAt: true, updatedAt: true }
    });
  } catch (e: unknown) {
    if (e instanceof PrismaClientKnownRequestError && e.code === 'P2025') {
      throw new ApiError('User not found', 404);
    }
    if (e instanceof PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new ApiError('Email already exists', 409);
    }
    throw e;
  }
};

export const setUserStatus = async (id: string, status: UserStatus) => {
  try {
    return await prisma.user.update({
      where: { id },
      data: { status },
      select: { id: true, email: true, role: true, status: true, createdAt: true, updatedAt: true }
    });
  } catch (e: unknown) {
    if (e instanceof PrismaClientKnownRequestError && e.code === 'P2025') {
      throw new ApiError('User not found', 404);
    }
    throw e;
  }
};
