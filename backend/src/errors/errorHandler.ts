import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from './AppError';
import { HttpStatus } from '../constants/httpStatusCodes';
import { sendError } from '../utils/apiResponse';
import { logger } from '../utils/logger';
import { env } from '../config/env';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  logger.error(`${err.name}: ${err.message}`, { stack: err.stack });

  // 1. Handled Operational Errors
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  // 2. Zod Request Validation Errors
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    sendError(res, 'Validation error', HttpStatus.BAD_REQUEST, formattedErrors);
    return;
  }

  // 3. Fallback for unhandled / programming errors
  const message =
    env.NODE_ENV === 'production'
      ? 'An internal server error occurred'
      : err.message || 'Internal Server Error';

  sendError(res, message, HttpStatus.INTERNAL_SERVER_ERROR);
}

