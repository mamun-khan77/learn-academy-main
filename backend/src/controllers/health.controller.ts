import { Request, Response, NextFunction } from 'express';
import { checkDatabaseConnection } from '../config/database';
import { sendSuccess } from '../utils/apiResponse';
import { env } from '../config/env';

export async function getHealthStatus(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dbCheck = await checkDatabaseConnection();

    const healthData = {
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
      version: '1.0.0',
      database: {
        provider: 'postgresql',
        status: dbCheck.connected ? 'CONNECTED' : 'DISCONNECTED',
        latencyMs: dbCheck.latencyMs ?? null,
        error: dbCheck.error ?? null,
      },
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        memoryUsage: process.memoryUsage(),
      },
    };

    sendSuccess(res, healthData, 'API and services health status retrieved successfully');
  } catch (err) {
    next(err);
  }
}

