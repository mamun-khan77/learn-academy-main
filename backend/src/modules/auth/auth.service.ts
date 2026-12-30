import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Role, UserStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../../errors/AppError';
import {
  generateRandomToken,
  hashToken,
  sanitizeUser,
  signAccessToken,
} from './auth.utils';
import {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from './auth.validator';
import { AuthResponse, AuthTokens, SanitizedUser } from './auth.types';

export class AuthService {
  /**
   * Register a new student account.
   * STRICT SECURITY: Always assigns Role.STUDENT regardless of input.
   */
  public async register(input: RegisterInput): Promise<AuthResponse> {
    const existingEmail = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (existingEmail) {
      throw new ConflictError('An account with this email address already exists.');
    }

    if (input.phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone: input.phone },
      });
      if (existingPhone) {
        throw new ConflictError('An account with this phone number already exists.');
      }
    }

    // Hash password with bcrypt (12 salt rounds)
    const passwordHash = await bcrypt.hash(input.password, 12);

    // Create user strictly with STUDENT role
    const user = await prisma.user.create({
      data: {
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || null,
        passwordHash,
        role: Role.STUDENT,
        status: UserStatus.ACTIVE,
        emailVerified: false,
      },
    });

    const tokens = await this.issueTokens(user);

    return {
      user: sanitizeUser(user),
      tokens,
    };
  }

  /**
   * Log in user with email & password.
   * Optional role constraint to enforce portal isolation (e.g. Admin portal).
   */
  public async login(input: LoginInput, roleConstraint?: Role[]): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        instructorProfile: {
          select: { approvalStatus: true, isActive: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (user.role === Role.INSTRUCTOR && roleConstraint?.includes(Role.INSTRUCTOR)) {
      if (!user.instructorProfile) {
        throw new ForbiddenError('Instructor profile is not available. Please contact an administrator.');
      }
      if (user.instructorProfile.approvalStatus === 'PENDING') {
        throw new ForbiddenError('Your instructor application is awaiting administrator approval.');
      }
      if (user.instructorProfile.approvalStatus === 'REJECTED') {
        throw new ForbiddenError('Your instructor application was not approved. Please contact support.');
      }
      if (!user.instructorProfile.isActive) {
        throw new ForbiddenError('Your instructor account is currently inactive.');
      }
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedError('Your account has been suspended. Please contact support.');
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new UnauthorizedError('Your account is currently inactive.');
    }

    // Portal isolation check
    if (roleConstraint && roleConstraint.length > 0 && !roleConstraint.includes(user.role)) {
      throw new ForbiddenError(
        `Access denied. Your account does not have permission to access this portal.`
      );
    }

    const tokens = await this.issueTokens(user);

    return {
      user: sanitizeUser(user),
      tokens,
    };
  }

  /**
   * Refresh Access Token with Token Rotation & Reuse Detection.
   */
  public async refreshAccessToken(rawRefreshToken: string): Promise<AuthTokens> {
    if (!rawRefreshToken) {
      throw new UnauthorizedError('Refresh token is required.');
    }

    const tokenHash = hashToken(rawRefreshToken);

    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    // 1. REUSE DETECTION: If token exists but is already revoked, an attacker is replaying it!
    if (storedToken && storedToken.isRevoked) {
      // Invalidate all tokens in this family immediately
      await prisma.refreshToken.updateMany({
        where: { family: storedToken.family },
        data: { isRevoked: true },
      });

      throw new UnauthorizedError(
        'Security Alert: Compromised session detected. All sessions in this token chain have been terminated. Please log in again.'
      );
    }

    // 2. Token not found or expired
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token. Please log in again.');
    }

    const user = storedToken.user;
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('User account is suspended or inactive.');
    }

    // 3. ROTATION: Revoke current token
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    // 4. Issue new token pair keeping the same family UUID
    const newAccessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    const newRawRefreshToken = generateRandomToken(40);
    const newTokenHash = hashToken(newRawRefreshToken);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: newTokenHash,
        family: storedToken.family, // Preserve family for future reuse detection
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRawRefreshToken,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    };
  }

  /**
   * Log out: Revoke the active refresh token.
   */
  public async logout(rawRefreshToken?: string): Promise<void> {
    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      await prisma.refreshToken.updateMany({
        where: { tokenHash },
        data: { isRevoked: true },
      });
    }
  }

  /**
   * Generate an expiring, single-use password reset token.
   */
  public async forgotPassword(input: ForgotPasswordInput): Promise<{ message: string; devResetToken?: string }> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    // Always return success to prevent email enumeration
    const genericResponse = {
      message: 'If an account matches that email, a password reset link has been dispatched.',
    };

    if (!user) {
      return genericResponse;
    }

    // Invalidate any previous unconsumed reset tokens
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, isUsed: false },
      data: { isUsed: true },
    });

    // Generate high-entropy 32-byte token
    const rawResetToken = generateRandomToken(32);
    const tokenHash = hashToken(rawResetToken);

    // Expire in 15 minutes
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    // In development/test mode, surface the token for direct testing
    return {
      ...genericResponse,
      ...(env.NODE_ENV !== 'production' && { devResetToken: rawResetToken }),
    };
  }

  /**
   * Reset password using a valid, unexpired token.
   */
  public async resetPassword(input: ResetPasswordInput): Promise<{ message: string }> {
    const tokenHash = hashToken(input.token);

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!resetRecord || resetRecord.isUsed || resetRecord.expiresAt < new Date()) {
      throw new BadRequestError('Invalid or expired password reset token. Please request a new link.');
    }

    const newPasswordHash = await bcrypt.hash(input.newPassword, 12);

    // Update password & mark token used in a single transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash: newPasswordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { isUsed: true },
      }),
      // Revoke all refresh tokens for security on password reset
      prisma.refreshToken.updateMany({
        where: { userId: resetRecord.userId },
        data: { isRevoked: true },
      }),
    ]);

    return { message: 'Password has been reset successfully. Please log in with your new password.' };
  }

  /**
   * Change password for an authenticated user.
   */
  public async changePassword(
    userId: string,
    input: ChangePasswordInput
  ): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('User not found.');
    }

    const isMatch = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestError('Current password is incorrect.');
    }

    const newPasswordHash = await bcrypt.hash(input.newPassword, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      }),
      // Revoke all refresh tokens to terminate all other sessions
      prisma.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      }),
    ]);

    return { message: 'Password updated successfully. Other sessions have been signed out.' };
  }

  /**
   * Get current authenticated user profile.
   */
  public async getMe(userId: string): Promise<SanitizedUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('User account not found.');
    }

    return sanitizeUser(user);
  }

  /**
   * Update current user profile.
   */
  public async updateProfile(userId: string, input: UpdateProfileInput): Promise<SanitizedUser> {
    if (input.phone) {
      const existing = await prisma.user.findFirst({
        where: {
          phone: input.phone,
          id: { not: userId },
        },
      });
      if (existing) {
        throw new ConflictError('Phone number is already associated with another account.');
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.fullName && { fullName: input.fullName }),
        ...(input.phone !== undefined && { phone: input.phone }),
        ...(input.profileImage !== undefined && { profileImage: input.profileImage }),
      },
    });

    return sanitizeUser(updated);
  }

  /**
   * Private helper to issue access + refresh tokens and register in database.
   */
  private async issueTokens(user: { id: string; email: string; role: Role; status: UserStatus }): Promise<AuthTokens> {
    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    const rawRefreshToken = generateRandomToken(40);
    const tokenHash = hashToken(rawRefreshToken);
    const family = crypto.randomUUID();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        family,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    };
  }
}

export const authService = new AuthService();

