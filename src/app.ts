import prisma from './config/prisma';

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

import dotenv from 'dotenv';
dotenv.config();

import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import recordRoutes from './routes/record.routes';
import dashboardRoutes from './routes/dashboard.routes';
import { errorHandler, notFoundHandler } from './utils/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get('/', (req: Request, res: Response) => {
  return res.status(200).json({
    message: 'Finance Dashboard API is running',
    status: 'healthy',
    endpoints: {
      health: '/health',
      auth: '/auth',
      users: '/users',
      records: '/records',
      dashboard: '/dashboard'
    }
  });
});

app.get('/health', (req: Request, res: Response) => {
  return res.status(200).json({ ok: true });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/records', recordRoutes);
app.use('/dashboard', dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET missing');
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
