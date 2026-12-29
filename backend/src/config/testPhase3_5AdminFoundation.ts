// ========================================================
// KhanAcademy LMS - Phase 3.5 Dynamic Admin Foundation Test Suite
// Verification of RBAC, Soft Delete, Audit Logs, Settings & CRUD
// ========================================================

import { prisma } from './database';
import { logger } from '../utils/logger';
import { Role, UserStatus } from '@prisma/client';
import { hasPermission } from '../constants/permissions';

async function runPhase3_5Tests() {
  logger.info('================================================================');
  logger.info('🚀 RUNNING PHASE 3.5 DYNAMIC ADMIN FOUNDATION INTEGRATION TESTS');
  logger.info('================================================================\n');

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

  const BASE_URL = 'http://localhost:5000/api/v1';

  // ----------------------------------------------------
  // TEST GROUP 1: Database Migration & Schema Integrity
  // ----------------------------------------------------
  logger.info('--- 1. Database Schema & Preservation Verification ---');

  const auditCount = await prisma.auditLog.count();
  assert(auditCount >= 0, 'audit_logs table exists and is accessible in PostgreSQL');

  const usersCount = await prisma.user.count();
  const coursesCount = await prisma.course.count();
  const paymentsCount = await prisma.payment.count();
  const enrollmentsCount = await prisma.enrollment.count();

  assert(usersCount >= 4, `All existing users preserved in PostgreSQL (count = ${usersCount})`);
  assert(coursesCount >= 12, `All courses preserved in PostgreSQL (count = ${coursesCount})`);
  assert(paymentsCount >= 1, `All payment records preserved (count = ${paymentsCount})`);
  assert(enrollmentsCount >= 1, `All enrollments preserved (count = ${enrollmentsCount})`);

  // Verify deletedAt nullable columns exist on sample models
  const sampleUser = await prisma.user.findFirst();
  assert(sampleUser?.deletedAt === null, 'User model has deletedAt column defaulting to null (active)');

  const sampleCourse = await prisma.course.findFirst();
  assert(sampleCourse?.deletedAt === null, 'Course model has deletedAt column defaulting to null (active)');

  // ----------------------------------------------------
  // TEST GROUP 2: Authentication & RBAC Token Generation
  // ----------------------------------------------------
  logger.info('\n--- 2. RBAC Permission Engine & Authorization Barriers ---');

  // Verify Permission mapping logic
  assert(hasPermission(Role.SUPER_ADMIN, 'student.delete'), 'Super Admin has permission student.delete via wildcard');
  assert(hasPermission(Role.ADMIN, 'course.create'), 'Admin role has course.create permission');
  assert(!hasPermission(Role.STUDENT, 'course.create'), 'Student role lacks course.create permission');
  assert(hasPermission(Role.ACCOUNTANT, 'payment.reconcile'), 'Accountant role has payment.reconcile permission');
  assert(!hasPermission(Role.ACCOUNTANT, 'course.delete'), 'Accountant role lacks course.delete permission');
  assert(hasPermission(Role.CONTENT_MANAGER, 'settings.update'), 'Content Manager has settings.update permission');
  assert(!hasPermission(Role.CONTENT_MANAGER, 'payment.refund'), 'Content Manager lacks payment.refund permission');

  // Login as Super Admin
  const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@khanacademy.edu.bd',
      password: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@KhanAcademy2026!',
    }),
  });
  const adminLoginData = (await adminLoginRes.json()) as any;
  assert(adminLoginRes.status === 200, 'Super Admin login succeeded');
  const adminToken = adminLoginData.data.accessToken;

  // Login as Student
  const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'student.demo@khanacademy.edu.bd',
      password: process.env.STUDENT_DEFAULT_PASSWORD || 'Student@KhanAcademy2026!',
    }),
  });
  const studentLoginData = (await studentLoginRes.json()) as any;
  assert(studentLoginRes.status === 200, 'Student login succeeded');
  const studentToken = studentLoginData.data.accessToken;

  // Student attempting to access /admin/users -> 403 Forbidden
  const studentForbiddenRes = await fetch(`${BASE_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(studentForbiddenRes.status === 403, 'Student access to /admin/users strictly rejected with 403 Forbidden');

  // Super Admin accessing /admin/users -> 200 OK
  const adminUsersRes = await fetch(`${BASE_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(adminUsersRes.status === 200, 'Super Admin access to /admin/users succeeded with 200 OK');
  const usersList = (await adminUsersRes.json()) as any;
  assert(Array.isArray(usersList.data), 'Users list returned as an array');
  assert(usersList.data.length >= 1, `Users list returned records (got ${usersList.data.length})`);

  // Security: Ensure passwordHash is never returned
  const firstUser = usersList.data[0];
  assert(!('passwordHash' in firstUser), 'passwordHash is strictly excluded from /admin/users response');
  assert(!('refreshTokens' in firstUser), 'refreshTokens are strictly excluded from /admin/users response');

  // ----------------------------------------------------
  // TEST GROUP 3: Admin Users Filtering & Search
  // ----------------------------------------------------
  logger.info('\n--- 3. Admin Users Search & Filtering ---');

  const searchRes = await fetch(`${BASE_URL}/admin/users?search=Tanvir`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const searchData = (await searchRes.json()) as any;
  assert(searchRes.status === 200, 'Search request succeeded');
  assert(
    searchData.data.some((u: any) => u.fullName.includes('Tanvir')),
    'Search by name query returned matching student Tanvir Ahmed'
  );

  const roleFilterRes = await fetch(`${BASE_URL}/admin/users?role=SUPER_ADMIN`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const roleFilterData = (await roleFilterRes.json()) as any;
  assert(
    roleFilterData.data.every((u: any) => u.role === 'SUPER_ADMIN'),
    'Role filter returns exclusively SUPER_ADMIN accounts'
  );

  // ----------------------------------------------------
  // TEST GROUP 4: User Status Update, Role Update & Audit Logging
  // ----------------------------------------------------
  logger.info('\n--- 4. User Status, Role Modification & Audit Trail ---');

  // Create temporary test user to test mutations safely
  const testEmail = `test.audit.${Date.now()}@khanacademy.edu.bd`;
  const createdTestUser = await prisma.user.create({
    data: {
      fullName: 'Test Audit Subject',
      email: testEmail,
      passwordHash: 'dummy_hash',
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
    },
  });

  // Change status to SUSPENDED via Admin API
  const updateStatusRes = await fetch(`${BASE_URL}/admin/users/${createdTestUser.id}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'SUSPENDED' }),
  });
  assert(updateStatusRes.status === 200, 'Admin successfully updated user status to SUSPENDED');
  const updatedStatusData = (await updateStatusRes.json()) as any;
  assert(updatedStatusData.data.status === 'SUSPENDED', 'User status persisted as SUSPENDED');

  // Change role to ACCOUNTANT via Admin API
  const updateRoleRes = await fetch(`${BASE_URL}/admin/users/${createdTestUser.id}/role`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ role: 'ACCOUNTANT' }),
  });
  assert(updateRoleRes.status === 200, 'Admin successfully updated user role to ACCOUNTANT');
  const updatedRoleData = (await updateRoleRes.json()) as any;
  assert(updatedRoleData.data.role === 'ACCOUNTANT', 'User role persisted as ACCOUNTANT');

  // Verify Audit Log was recorded
  const auditLogsRes = await fetch(`${BASE_URL}/admin/audit-logs?entityId=${createdTestUser.id}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const auditLogsData = (await auditLogsRes.json()) as any;
  assert(auditLogsRes.status === 200, 'Audit logs retrieved successfully');
  assert(
    auditLogsData.data.some((l: any) => l.action === 'STATUS_CHANGE'),
    'STATUS_CHANGE action was recorded in audit_logs'
  );
  assert(
    auditLogsData.data.some((l: any) => l.action === 'ROLE_CHANGE'),
    'ROLE_CHANGE action was recorded in audit_logs'
  );

  // ----------------------------------------------------
  // TEST GROUP 5: Soft Delete & Dependency Protection
  // ----------------------------------------------------
  logger.info('\n--- 5. Soft Delete & Restore Lifecycle ---');

  // Soft delete test user
  const softDeleteRes = await fetch(`${BASE_URL}/admin/users/${createdTestUser.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(softDeleteRes.status === 200, 'User account soft-deleted successfully');
  const softDeletedData = (await softDeleteRes.json()) as any;
  assert(Boolean(softDeletedData.data.deletedAt), 'User record has non-null deletedAt timestamp');

  // Verify user still exists in database (not deleted from disk)
  const dbUser = await prisma.user.findUnique({ where: { id: createdTestUser.id } });
  assert(Boolean(dbUser), 'Record still physically exists in PostgreSQL');
  assert(Boolean(dbUser?.deletedAt), 'Database confirms deletedAt timestamp is set');

  // Restore soft-deleted user
  const restoreRes = await fetch(`${BASE_URL}/admin/users/${createdTestUser.id}/restore`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(restoreRes.status === 200, 'User account restored successfully');
  const restoredData = (await restoreRes.json()) as any;
  assert(restoredData.data.deletedAt === null, 'Restored user has deletedAt = null');

  // Super Admin deletion protection check
  const superAdminUser = await prisma.user.findFirst({ where: { role: Role.SUPER_ADMIN } });
  if (superAdminUser) {
    const deleteSuperAdminRes = await fetch(`${BASE_URL}/admin/users/${superAdminUser.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(
      deleteSuperAdminRes.status === 400,
      'SECURITY: Attempt to delete the only Super Admin was strictly rejected with 400 Bad Request'
    );
  }

  // Cleanup test user
  await prisma.auditLog.deleteMany({ where: { entityId: createdTestUser.id } });
  await prisma.user.delete({ where: { id: createdTestUser.id } });

  // ----------------------------------------------------
  // TEST GROUP 6: Dynamic Site Settings & CMS APIs
  // ----------------------------------------------------
  logger.info('\n--- 6. Dynamic Site Settings & CMS Management ---');

  const settingsRes = await fetch(`${BASE_URL}/admin/settings`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(settingsRes.status === 200, 'Site settings retrieved successfully');
  const settingsData = (await settingsRes.json()) as any;
  assert(settingsData.data.length >= 7, `Site settings contains all seeded settings (count = ${settingsData.data.length})`);

  // Update a setting via API
  const updateSettingRes = await fetch(`${BASE_URL}/admin/settings/site_statistics`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      value: [
        { key: 'students', labelBn: 'মোট শিক্ষার্থী', labelEn: 'Total Students', value: 15000, sortOrder: 1 },
        { key: 'graduates', labelBn: 'সফল গ্র্যাজুয়েট', labelEn: 'Successful Graduates', value: 5000, sortOrder: 2 },
      ],
      group: 'stats',
    }),
  });
  assert(updateSettingRes.status === 200, 'Site setting updated successfully');

  // Verify persistence in PostgreSQL
  const dbSetting = await prisma.siteSetting.findUnique({ where: { key: 'site_statistics' } });
  assert(Boolean(dbSetting), 'Site setting persisted in PostgreSQL');
  assert(
    Array.isArray(dbSetting?.value) && (dbSetting?.value as any)[0].value === 15000,
    'Site setting value updated in database'
  );

  // Restore original stats value
  await prisma.siteSetting.update({
    where: { key: 'site_statistics' },
    data: {
      value: [
        { key: 'students', labelBn: 'মোট শিক্ষার্থী', labelEn: 'Total Students', value: 12500, sortOrder: 1 },
        { key: 'graduates', labelBn: 'সফল গ্র্যাজুয়েট', labelEn: 'Successful Graduates', value: 4800, sortOrder: 2 },
        { key: 'courses', labelBn: 'উপলব্ধ কোর্স', labelEn: 'Available Courses', value: 12, sortOrder: 3 },
        { key: 'instructors', labelBn: 'ইন্ডাস্ট্রি এক্সপার্ট ইন্সট্রাক্টর', labelEn: 'Industry Expert Instructors', value: 6, sortOrder: 4 },
      ],
    },
  });

  // ----------------------------------------------------
  // TEST GROUP 7: Financial Protection & Phase 3 Overview Integrity
  // ----------------------------------------------------
  logger.info('\n--- 7. Financial Immutability & Phase 3 Overview Telemetry ---');

  const overviewRes = await fetch(`${BASE_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(overviewRes.status === 200, 'Phase 3 Overview endpoint continues to return 200 OK');
  const overview = (await overviewRes.json()) as any;
  assert(overview.data.kpis.completedPaymentAmount === 7999, 'Completed revenue remains exactly ৳7,999');
  assert(overview.data.kpis.totalCourses >= 12, 'Total courses remains at least 12');

  logger.info('\n================================================================');
  logger.info(`🎉 ALL ${total} PHASE 3.5 DYNAMIC ADMIN FOUNDATION ASSERTIONS PASSED (${passed}/${total})`);
  logger.info('================================================================\n');

  await prisma.$disconnect();
}

runPhase3_5Tests().catch(async (err) => {
  logger.error('Phase 3.5 Test Failed:', err);
  await prisma.$disconnect();
  process.exit(1);
});

