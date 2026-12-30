import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import { verifyAccessToken } from '../modules/auth/auth.utils';
import { prisma } from '../config/database';
import { UserStatus } from '@prisma/client';

function getInstructorPermissions(permissions: unknown): string[] | undefined {
  if (!Array.isArray(permissions)) return undefined;
  return permissions.filter((permission): permission is string => typeof permission === 'string');
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;

    // 1. Check Authorization Bearer header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
    // 2. Check cookies fallback
    else if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
    }

    if (!token) {
      throw new UnauthorizedError('Authentication required. No token provided.');
    }

    // 3. Verify JWT
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedError('Invalid or expired access token.');
    }

    // 4. Verify user exists in database and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        instructorProfile: {
          select: { approvalStatus: true, isActive: true, permissions: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError('User account associated with this token no longer exists.');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedError('Your account has been suspended. Please contact support.');
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new UnauthorizedError('Your account is currently inactive.');
    }

    if (
      user.role === 'INSTRUCTOR' &&
      (!user.instructorProfile ||
        user.instructorProfile.approvalStatus !== 'APPROVED' ||
        !user.instructorProfile.isActive)
    ) {
      throw new ForbiddenError('Your instructor account is not approved or is inactive.');
    }

    // Attach to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      ...(user.role === 'INSTRUCTOR' &&
        getInstructorPermissions(user.instructorProfile?.permissions) !== undefined && {
          customPermissions: getInstructorPermissions(user.instructorProfile?.permissions),
        }),
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Optional authentication: Populates req.user if a valid token is present,
 * but proceeds without error if unauthenticated.
 */
export async function optionalAuthenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
    }

    if (!token) {
      return next();
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        instructorProfile: {
          select: { approvalStatus: true, isActive: true, permissions: true },
        },
      },
    });

    if (
      user &&
      user.status === UserStatus.ACTIVE &&
      (user.role !== 'INSTRUCTOR' ||
        (user.instructorProfile?.approvalStatus === 'APPROVED' && user.instructorProfile.isActive))
    ) {
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        ...(user.role === 'INSTRUCTOR' &&
          getInstructorPermissions(user.instructorProfile?.permissions) !== undefined && {
            customPermissions: getInstructorPermissions(user.instructorProfile?.permissions),
          }),
      };
    }

    next();
  } catch {
    next();
  }
}
