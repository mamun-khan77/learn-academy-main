import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { authService } from './auth.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';
import { getRefreshTokenCookieOptions } from './auth.utils';

export class AuthController {
  public async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.register(req.body);

      // Set refresh token in secure HttpOnly cookie
      res.cookie('refresh_token', result.tokens.refreshToken, getRefreshTokenCookieOptions());

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.tokens.accessToken,
          expiresIn: result.tokens.expiresIn,
        },
        'Registration successful. Welcome to KhanAcademy!',
        HttpStatus.CREATED
      );
    } catch (err) {
      next(err);
    }
  }

  public async studentLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body);

      res.cookie('refresh_token', result.tokens.refreshToken, getRefreshTokenCookieOptions());

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.tokens.accessToken,
          expiresIn: result.tokens.expiresIn,
        },
        'Login successful.'
      );
    } catch (err) {
      next(err);
    }
  }

  public async adminLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body, [Role.ADMIN, Role.SUPER_ADMIN]);

      res.cookie('refresh_token', result.tokens.refreshToken, getRefreshTokenCookieOptions());

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.tokens.accessToken,
          expiresIn: result.tokens.expiresIn,
        },
        'Admin authentication successful.'
      );
    } catch (err) {
      next(err);
    }
  }

  public async instructorLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body, [Role.INSTRUCTOR]);

      res.cookie('refresh_token', result.tokens.refreshToken, getRefreshTokenCookieOptions());

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.tokens.accessToken,
          expiresIn: result.tokens.expiresIn,
        },
        'Instructor authentication successful.'
      );
    } catch (err) {
      next(err);
    }
  }

  public async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Check cookie first, fallback to request body
      const refreshToken = req.cookies.refresh_token || req.body.refreshToken;

      const tokens = await authService.refreshAccessToken(refreshToken);

      res.cookie('refresh_token', tokens.refreshToken, getRefreshTokenCookieOptions());

      sendSuccess(
        res,
        {
          accessToken: tokens.accessToken,
          expiresIn: tokens.expiresIn,
        },
        'Access token refreshed successfully.'
      );
    } catch (err) {
      next(err);
    }
  }

  public async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const refreshToken = req.cookies.refresh_token || req.body.refreshToken;

      await authService.logout(refreshToken);

      // Clear cookie
      res.clearCookie('refresh_token', getRefreshTokenCookieOptions());

      sendSuccess(res, null, 'Logged out successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.getMe(req.user!.id);
      sendSuccess(res, user, 'User profile retrieved successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await authService.updateProfile(req.user!.id, req.body);
      sendSuccess(res, updated, 'Profile updated successfully.');
    } catch (err) {
      next(err);
    }
  }

  public async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.forgotPassword(req.body);
      sendSuccess(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  public async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.resetPassword(req.body);
      sendSuccess(res, null, result.message);
    } catch (err) {
      next(err);
    }
  }

  public async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.changePassword(req.user!.id, req.body);
      sendSuccess(res, null, result.message);
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();

