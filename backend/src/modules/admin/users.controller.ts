// ========================================================
// KhanAcademy Backend - Admin Users Controller
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { Request, Response, NextFunction } from 'express';
import { adminUsersService } from './users.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class AdminUsersController {
  async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminUsersService.getUsers(req.query as any);
      sendSuccess(res, result.users, 'Users retrieved successfully', HttpStatus.OK, result.pagination);
    } catch (err) {
      next(err);
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await adminUsersService.getUserById(req.params.id);
      sendSuccess(res, user, 'User details retrieved successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async updateUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await adminUsersService.updateUserStatus(
        req.params.id,
        req.body.status,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, updated, 'User status updated successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await adminUsersService.updateUserRole(
        req.params.id,
        req.body.role,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, updated, 'User role updated successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async softDeleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminUsersService.softDeleteUser(
        req.params.id,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, result, 'User account archived successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }

  async restoreUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminUsersService.restoreUser(
        req.params.id,
        req.user,
        req.ip,
        req.get('user-agent')
      );
      sendSuccess(res, result, 'User account restored successfully', HttpStatus.OK);
    } catch (err) {
      next(err);
    }
  }
}

export const adminUsersController = new AdminUsersController();

