import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { INSTRUCTOR_PHOTOS_DIR } from './middlewares/uploadInstructorFiles';
import { env } from './config/env';
import { apiV1Routes } from './routes';
import { notFoundHandler } from './middlewares/notFoundHandler';
import { errorHandler } from './errors/errorHandler';

export function createApp(): Application {
  const app: Application = express();

  // Security headers
  app.use(helmet());

  // CORS configuration
  const allowedOrigins = [
    env.CLIENT_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
  ];
  const lanDevOriginPattern =
    /^http:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+):(5173|5174)$/;
  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          (env.NODE_ENV !== 'production' && lanDevOriginPattern.test(origin))
        ) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // Response compression
  app.use(compression());

  // Request logging
  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
  }

  // Body and cookie parsing
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use('/uploads/instructor-photos', express.static(INSTRUCTOR_PHOTOS_DIR, { index: false }));

  // Root welcome / basic ping
  app.get('/', (_req, res) => {
    res.json({
      name: 'KhanAcademy API',
      version: '1.0.0',
      description: 'Official Backend API for KhanAcademy Bangladesh',
      health: `${env.API_PREFIX}/health`,
    });
  });

  // Mount API v1
  app.use(env.API_PREFIX, apiV1Routes);

  // 404 Handler
  app.use(notFoundHandler);

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
}

