import { Response } from 'express';
import { ApiResponse } from '../types';

export const sendSuccess = <T>(res: Response, data: T, message = 'Success', statusCode = 200) => {
  const response: ApiResponse<T> = { success: true, message, data };
  return res.status(statusCode).json(response);
};

export const sendError = (res: Response, message: string, statusCode = 400, error?: string) => {
  const response: ApiResponse = { success: false, message, error };
  return res.status(statusCode).json(response);
};

export const sendPaginated = <T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
) => {
  const response: ApiResponse<T[]> = {
    success: true,
    data,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
  return res.status(200).json(response);
};
