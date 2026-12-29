// ========================================================
// KhanAcademy Backend - Admin Dashboard & Management Routes
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { Router } from 'express';
import { Role } from '@prisma/client';
import { adminController } from './admin.controller';
import { adminUsersController } from './users.controller';
import { adminSettingsController } from './settings.controller';
import { adminRecordsController } from './records.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authorizeRoles, requirePermission } from '../../middlewares/authorize';
import { validateRequest } from '../../middlewares/validateRequest';
import {
  updateSiteSettingSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from './users.validator';

const router = Router();

// Strict Authentication Barrier for all administrative routes
router.use(authenticate);

// Restrict administrative gateway to authorized roles
router.use(
  authorizeRoles(
    Role.SUPER_ADMIN,
    Role.ADMIN,
    Role.ACCOUNTANT,
    Role.CONTENT_MANAGER,
    Role.SUPPORT_MANAGER
  )
);

// --------------------------------------------------------
// 1. Overview Telemetry
// --------------------------------------------------------
router.get('/overview', adminController.getOverview);

// --------------------------------------------------------
// 2. User & Student Management Endpoints (RBAC-enforced)
// --------------------------------------------------------
router.get(
  '/users',
  requirePermission('student.view'),
  adminUsersController.getUsers
);

router.get(
  '/users/:id',
  requirePermission('student.view'),
  adminUsersController.getUserById
);

router.patch(
  '/users/:id/status',
  requirePermission('student.update'),
  validateRequest(updateUserStatusSchema),
  adminUsersController.updateUserStatus
);

router.patch(
  '/users/:id/role',
  requirePermission('admin.manage_permissions'),
  validateRequest(updateUserRoleSchema),
  adminUsersController.updateUserRole
);

router.delete(
  '/users/:id',
  requirePermission('student.delete'),
  adminUsersController.softDeleteUser
);

router.post(
  '/users/:id/restore',
  requirePermission('student.update'),
  adminUsersController.restoreUser
);

// --------------------------------------------------------
// 3. Dynamic Site Settings & CMS Endpoints
// --------------------------------------------------------
router.get(
  '/settings',
  requirePermission('settings.view'),
  adminSettingsController.getAllSettings
);

router.get(
  '/settings/:key',
  requirePermission('settings.view'),
  adminSettingsController.getSettingByKey
);

router.put(
  '/settings/:key',
  requirePermission('settings.update'),
  validateRequest(updateSiteSettingSchema),
  adminSettingsController.updateSetting
);

// --------------------------------------------------------
// 4. Administrative Audit Trail Stream
// --------------------------------------------------------
router.get(
  '/audit-logs',
  requirePermission('audit.view'),
  adminSettingsController.getAuditLogs
);

// --------------------------------------------------------
// 5. Data Records & Management Center (Full PostgreSQL CRUD)
// --------------------------------------------------------
router.get(
  '/records/stats',
  requirePermission('settings.view'),
  adminRecordsController.getDatabaseStats
);

router.get(
  '/records/:entity/export',
  requirePermission('settings.view'),
  adminRecordsController.exportCsv
);

router.get(
  '/records/:entity',
  requirePermission('settings.view'),
  adminRecordsController.getRecords
);

router.get(
  '/records/:entity/:id',
  requirePermission('settings.view'),
  adminRecordsController.getRecordById
);

router.post(
  '/records/:entity',
  requirePermission('settings.update'),
  adminRecordsController.createRecord
);

router.patch(
  '/records/:entity/:id',
  requirePermission('settings.update'),
  adminRecordsController.updateRecord
);

router.delete(
  '/records/:entity/:id',
  requirePermission('settings.update'),
  adminRecordsController.deleteRecord
);

router.post(
  '/records/:entity/:id/restore',
  requirePermission('settings.update'),
  adminRecordsController.restoreRecord
);

export const adminRoutes = router;
