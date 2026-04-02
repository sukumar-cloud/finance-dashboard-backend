import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Prisma, UserRole, UserStatus } from '@prisma/client';

import prisma from '../config/prisma';
import { ApiError } from '../utils/errorHandler';

const signToken = (user: { id: string; email: string; role: UserRole; status: UserStatus }) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError('Server misconfigured: JWT_SECRET missing', 500);
  }

  const expiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];
  const options: SignOptions = { expiresIn };

  return jwt.sign({ id: user.id, email: user.email, role: user.role, status: user.status }, secret, options);
};

export const registerFirstAdmin = async (email: string, password: string) => {
  const existingCount = await prisma.user.count();
  if (existingCount > 0) {
    throw new ApiError('Registration disabled', 403);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE
      },
      select: { id: true, email: true, role: true, status: true, createdAt: true }
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role, status: user.status });
    return { user, token };
  } catch (e: unknown) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new ApiError('Email already exists', 409);
    }
    throw e;
  }
};

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError('Invalid credentials', 401);
  }
  if (user.status !== UserStatus.ACTIVE) {
    throw new ApiError('User is inactive', 403);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new ApiError('Invalid credentials', 401);
  }

  const token = signToken(user);
  return { token };
};
