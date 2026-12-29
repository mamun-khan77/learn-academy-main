// ========================================================
// KhanAcademy Backend - Admin Users Validation Schemas
// Phase 3.5: Dynamic Admin Control Foundation
// ========================================================

import { z } from 'zod';
import { Role, UserStatus } from '@prisma/client';

export const updateUserStatusSchema = z.object({
  status: z.nativeEnum(UserStatus, {
    errorMap: () => ({ message: 'Invalid user status. Valid: ACTIVE, INACTIVE, SUSPENDED' }),
  }),
});

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(Role, {
    errorMap: () => ({ message: 'Invalid role provided' }),
  }),
});

export const updateSiteSettingSchema = z.object({
  value: z.any(),
  group: z.string().optional(),
});
