import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load .env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),
  API_PREFIX: z.string().default('/api/v1'),
  CLIENT_URL: z.string().default('http://localhost:5174'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  ADMIN_EMAIL: z.string().email().default('admin@khanacademy.edu.bd'),
  ADMIN_PASSWORD: z.string().min(8).default('Admin@KhanAcademy2026!'),
  ADMIN_NAME: z.string().default('Super Administrator'),

  // SSLCommerz Payment Gateway (Bangladesh Sandbox)
  SSLCOMMERZ_STORE_ID: z.string().default('testbox'),
  SSLCOMMERZ_STORE_PASSWD: z.string().default('qwerty'),
  SSLCOMMERZ_IS_SANDBOX: z.string().transform((val) => val === 'true').default('true'),
  SSLCOMMERZ_API_URL: z.string().default('https://sandbox.sslcommerz.com'),

  // bKash Tokenized Checkout (Sandbox)
  BKASH_APP_KEY: z.string().default('sandbox_app_key_placeholder'),
  BKASH_APP_SECRET: z.string().default('sandbox_app_secret_placeholder'),
  BKASH_USERNAME: z.string().default('sandbox_username_placeholder'),
  BKASH_PASSWORD: z.string().default('sandbox_password_placeholder'),
  BKASH_BASE_URL: z.string().default('https://tokenized.sandbox.bka.sh/v1.2.0-beta'),
  BKASH_CALLBACK_URL: z.string().default('http://localhost:5000/api/v1/payments/bkash/callback'),

  // Nagad Payment Gateway (Sandbox)
  NAGAD_MERCHANT_ID: z.string().default('683002007104225'),
  NAGAD_PUBLIC_KEY: z.string().default('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...'),
  NAGAD_PRIVATE_KEY: z.string().default('MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEA...'),
  NAGAD_BASE_URL: z.string().default('http://sandbox.mynagad.com:10080/remote-payment-gateway-1.0/api/dfs'),
  NAGAD_CALLBACK_URL: z.string().default('http://localhost:5000/api/v1/payments/nagad/callback'),

  // Official Verified Bank Accounts Configuration (JSON string)
  BANK_ACCOUNTS_CONFIG: z.string().optional(),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default('KhanAcademy Bangladesh <noreply@khanacademy.edu.bd>'),
  EMAIL_ENABLED: z.string().transform((val) => val === 'true').default('false'),

  STORAGE_DRIVER: z.enum(['local', 'cloudinary']).default('local'),
  UPLOAD_DIR: z.string().default('uploads'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables configuration:');
  console.error(parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;

