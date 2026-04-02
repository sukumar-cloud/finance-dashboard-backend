import { NextFunction, Request, Response } from 'express';

export class ApiError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const notFoundHandler = (req: Request, res: Response) => {
  return res.status(404).json({
    success: false,
    message: 'Route not found'
  });
};

export const errorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  const apiError = err instanceof ApiError ? err : new ApiError('Internal Server Error', 500);
  const statusCode = apiError.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    error: {
      message: apiError.message,
      details: apiError.details
    }
  });
};
