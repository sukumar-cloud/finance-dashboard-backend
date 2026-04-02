import { Response } from 'express';

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

export const sendSuccess = <T>(res: Response, statusCode: number, data: T) => {
  const payload: ApiSuccessResponse<T> = { success: true, data };
  return res.status(statusCode).json(payload);
};
