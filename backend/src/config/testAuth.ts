// ========================================================
// KhanAcademy E-Learning Platform - Phase 5 Auth Test Suite
// ========================================================

import bcrypt from 'bcryptjs';
import { Role, UserStatus } from '@prisma/client';
import { logger } from '../utils/logger';
import {
  hashToken,
  signAccessToken,
  verifyAccessToken,
  sanitizeUser,
  generateRandomToken,
} from '../modules/auth/auth.utils';
import {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
  BD_PHONE_REGEX,
} from '../modules/auth/auth.validator';
import { isResourceOwnerOrAdmin, isAssignedInstructorOrAdmin } from '../middlewares/authorize';

async function runAuthTests() {
  logger.info('========================================================');
  logger.info('🚀 RUNNING PHASE 5: AUTHENTICATION & RBAC TEST SUITE');
  logger.info('========================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, testName: string) {
    total++;
    if (condition) {
      logger.info(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      logger.error(`❌ [FAIL] ${testName}`);
      throw new Error(`Test failed: ${testName}`);
    }
  }

  // ----------------------------------------------------
  // TEST GROUP 1: Cryptography & Password Hashing
  // ----------------------------------------------------
  logger.info('--- 1. Cryptography & Password Hashing ---');
  const password = 'StrongPassword2026!';
  const saltRounds = 12;
  const hash = await bcrypt.hash(password, saltRounds);

  assert(hash.startsWith('$2a$12$') || hash.startsWith('$2b$12$'), 'bcrypt uses 12 salt rounds');
  assert(await bcrypt.compare(password, hash), 'bcrypt.compare verifies genuine password');
  assert(!(await bcrypt.compare('WrongPassword999!', hash)), 'bcrypt.compare rejects incorrect password');

  // ----------------------------------------------------
  // TEST GROUP 2: JWT Access Token Lifecycle
  // ----------------------------------------------------
  logger.info('\n--- 2. JWT Access Token Signing & Verification ---');
  const payload = {
    userId: 'user-uuid-1234',
    email: 'student@khanacademy.edu.bd',
    role: Role.STUDENT,
    status: UserStatus.ACTIVE,
  };

  const token = signAccessToken(payload);
  assert(typeof token === 'string' && token.split('.').length === 3, 'JWT has valid header.payload.signature format');

  const decoded = verifyAccessToken(token);
  assert(decoded.userId === payload.userId, 'JWT decodes correct userId');
  assert(decoded.role === Role.STUDENT, 'JWT decodes correct role');
  assert(decoded.email === payload.email, 'JWT decodes correct email');

  // ----------------------------------------------------
  // TEST GROUP 3: Sensitive Data Sanitization
  // ----------------------------------------------------
  logger.info('\n--- 3. User Data Sanitization (Zero Password Exposure) ---');
  const rawUser = {
    id: 'user-uuid-1234',
    fullName: 'Rahim Uddin',
    email: 'rahim@example.com',
    phone: '+8801712345678',
    passwordHash: '$2a$12$SuperSecretHashedPasswordMustNeverLeakInAPIResponse',
    profileImage: null,
    role: Role.STUDENT,
    status: UserStatus.ACTIVE,
    emailVerified: false,
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const sanitized = sanitizeUser(rawUser);
  assert(!('passwordHash' in sanitized), 'passwordHash is stripped from sanitized user');
  assert(sanitized.email === rawUser.email, 'User public fields preserved');
  assert(sanitized.role === Role.STUDENT, 'User role preserved');

  // ----------------------------------------------------
  // TEST GROUP 4: Refresh Token SHA-256 Hashing & Storage Security
  // ----------------------------------------------------
  logger.info('\n--- 4. Refresh Token Hashing & Rotation Logic ---');
  const rawRefreshToken = generateRandomToken(40);
  const tokenHash = hashToken(rawRefreshToken);

  assert(rawRefreshToken.length === 80, 'Raw refresh token is high-entropy 40 bytes hex string');
  assert(tokenHash.length === 64, 'Token hash is valid SHA-256 64-character hex digest');
  assert(tokenHash !== rawRefreshToken, 'Raw token and token hash are non-identical');
  assert(hashToken(rawRefreshToken) === tokenHash, 'SHA-256 hashing is deterministic');

  // ----------------------------------------------------
  // TEST GROUP 5: Input Validation & Bangladeshi Phone Validation
  // ----------------------------------------------------
  logger.info('\n--- 5. Zod Input Validation & Bangladeshi Phone Regex ---');
  assert(BD_PHONE_REGEX.test('01712345678'), 'Valid local phone 01712345678 accepted');
  assert(BD_PHONE_REGEX.test('+8801812345678'), 'Valid international phone +8801812345678 accepted');
  assert(!BD_PHONE_REGEX.test('01112345678'), 'Invalid operator prefix 011 rejected (valid are 013-019)');
  assert(!BD_PHONE_REGEX.test('12345'), 'Short phone number rejected');

  // Test Zod Registration Schema
  const validRegister = registerSchema.safeParse({
    fullName: 'Sumaiya Akter',
    email: 'sumaiya@example.com',
    password: 'Password123!',
    phone: '01912345678',
  });
  assert(validRegister.success, 'Valid registration payload passes Zod schema');

  const weakPasswordRegister = registerSchema.safeParse({
    fullName: 'Sumaiya Akter',
    email: 'sumaiya@example.com',
    password: 'weak', // Less than 8 characters, no uppercase/digit
    phone: '01912345678',
  });
  assert(!weakPasswordRegister.success, 'Weak password rejected by Zod schema');

  // ----------------------------------------------------
  // TEST GROUP 6: Role-Based Access Control (RBAC)
  // ----------------------------------------------------
  logger.info('\n--- 6. Role-Based Access Control (RBAC) & Resource Checks ---');
  const studentUser = { id: 'student-1', email: 's@test.com', role: Role.STUDENT, status: UserStatus.ACTIVE };
  const instructorUser = { id: 'inst-1', email: 'i@test.com', role: Role.INSTRUCTOR, status: UserStatus.ACTIVE };
  const adminUser = { id: 'admin-1', email: 'a@test.com', role: Role.ADMIN, status: UserStatus.ACTIVE };
  const superAdminUser = { id: 'super-1', email: 'sa@test.com', role: Role.SUPER_ADMIN, status: UserStatus.ACTIVE };

  // Resource ownership
  assert(isResourceOwnerOrAdmin('student-1', studentUser), 'Student can access their own resource');
  assert(!isResourceOwnerOrAdmin('student-2', studentUser), 'Student CANNOT access another student resource');
  assert(isResourceOwnerOrAdmin('student-2', adminUser), 'Admin CAN access student resource');
  assert(isResourceOwnerOrAdmin('student-2', superAdminUser), 'Super Admin CAN access student resource');

  // Instructor assigned course checks
  assert(isAssignedInstructorOrAdmin('inst-1', instructorUser), 'Instructor can manage their assigned course');
  assert(!isAssignedInstructorOrAdmin('inst-2', instructorUser), 'Instructor CANNOT manage another instructor course');
  assert(isAssignedInstructorOrAdmin('inst-2', adminUser), 'Admin CAN manage any instructor course');

  // ----------------------------------------------------
  // TEST GROUP 7: Password Reset Single-Use Token Logic
  // ----------------------------------------------------
  logger.info('\n--- 7. Password Reset Single-Use Token Logic ---');
  const rawResetToken = generateRandomToken(32);
  const resetTokenHash = hashToken(rawResetToken);
  assert(rawResetToken.length === 64, 'Reset token is 32 bytes hex');
  assert(resetTokenHash.length === 64, 'Reset token hash is SHA-256 64-char hex');

  const validReset = resetPasswordSchema.safeParse({
    token: rawResetToken,
    newPassword: 'BrandNewPassword2026!',
  });
  assert(validReset.success, 'Valid reset password payload passes Zod schema');

  // Summary
  logger.info('\n========================================================');
  logger.info(`🎉 ALL TESTS PASSED: ${passed}/${total} assertions verified!`);
  logger.info('========================================================');
}

runAuthTests().catch((err) => {
  logger.error('Auth test failed:', err);
  process.exit(1);
});

