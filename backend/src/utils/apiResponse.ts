import { Response } from 'express';
import { HttpStatus, HttpStatusCode } from '../constants/httpStatusCodes';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  pagination?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown[];
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Request successful',
  statusCode: HttpStatusCode = HttpStatus.OK,
  pagination?: PaginationMeta
): Response {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    ...(pagination && { pagination }),
  };
  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  message = 'An unexpected error occurred',
  statusCode: HttpStatusCode = HttpStatus.INTERNAL_SERVER_ERROR,
  errors?: unknown[]
): Response {
  const payload: ApiErrorResponse = {
    success: false,
    message,
    ...(errors && errors.length > 0 && { errors }),
  };
  return res.status(statusCode).json(payload);
}

