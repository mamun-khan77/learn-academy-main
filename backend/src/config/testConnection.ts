import { checkDatabaseConnection, disconnectDatabase } from './database';
import { env } from './env';
import { logger } from '../utils/logger';

async function testConnection() {
  logger.info('--- Database Diagnostic Tool ---');
  logger.info(`Target URL: ${env.DATABASE_URL.replace(/:[^:@]*@/, ':****@')}`);
  logger.info('Testing connection...');

  const result = await checkDatabaseConnection();

  if (result.connected) {
    logger.info(`✅ Connection SUCCESSFUL! Latency: ${result.latencyMs}ms`);
  } else {
    logger.error(`❌ Connection FAILED: ${result.error}`);
    logger.info('Troubleshooting tips:');
    logger.info('1. Ensure PostgreSQL is installed and service is started.');
    logger.info('2. Verify DATABASE_URL in .env matches your PostgreSQL username, password, and port.');
    logger.info('3. If using Supabase / Neon / Cloud PostgreSQL, provide the cloud connection string in .env.');
  }

  await disconnectDatabase();
}

testConnection().catch((err) => {
  logger.error('Unexpected diagnostic error:', err);
  process.exit(1);
});

