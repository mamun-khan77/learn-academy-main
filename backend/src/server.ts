import { createApp } from './app';
import { env } from './config/env';
import { logger } from './utils/logger';
import { checkDatabaseConnection, disconnectDatabase } from './config/database';

async function bootstrap() {
  const app = createApp();

  const server = app.listen(env.PORT, async () => {
    logger.info(`🚀 KhanAcademy Backend running on port ${env.PORT} [${env.NODE_ENV}]`);
    logger.info(`📡 API v1 Base URL: http://localhost:${env.PORT}${env.API_PREFIX}`);
    logger.info(`🩺 Health Check: http://localhost:${env.PORT}${env.API_PREFIX}/health`);

    // Verify database connection at startup
    const dbStatus = await checkDatabaseConnection();
    if (dbStatus.connected) {
      logger.info(`✅ PostgreSQL Database connected successfully (${dbStatus.latencyMs}ms)`);
    } else {
      logger.warn(
        `⚠️  Database connection warning: ${dbStatus.error}. Check PostgreSQL status or DATABASE_URL in .env`
      );
    }
  });

  // Graceful shutdown handling
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      logger.info('HTTP server closed.');
      await disconnectDatabase();
      logger.info('Database disconnected.');
      process.exit(0);
    });

    // Force shutdown after timeout
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection:', reason);
  });

  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start KhanAcademy backend:', err);
  process.exit(1);
});

