import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(`[Error] ${err.name}: ${err.message}`);

  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    sendError(res, 'Invalid token', 401);
    return;
  }

  if (err.name === 'TokenExpiredError') {
    sendError(res, 'Token expired', 401);
    return;
  }

  if ((err as NodeJS.ErrnoException & { code?: string }).code === 'P2002') {
    sendError(res, 'Resource already exists (unique constraint violation)', 409);
    return;
  }

  if ((err as NodeJS.ErrnoException & { code?: string }).code === 'P2025') {
    sendError(res, 'Resource not found', 404);
    return;
  }

  sendError(res, 'Internal server error', 500, err.message);
};
