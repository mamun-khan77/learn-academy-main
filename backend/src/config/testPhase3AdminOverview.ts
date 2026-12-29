// ========================================================
// KhanAcademy LMS - Phase 3 Admin Overview Integration Test
// ========================================================

import { prisma } from './database';
import { logger } from '../utils/logger';

async function runPhase3Tests() {
  logger.info('================================================================');
  logger.info('🚀 RUNNING PHASE 3 ADMIN OVERVIEW INTEGRATION TESTS');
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

  // 1. Test Unauthenticated Access Rejection
  logger.info('Test 1: Unauthenticated request to /admin/overview');
  const unauthRes = await fetch(`${BASE_URL}/admin/overview`);
  assert(unauthRes.status === 401, `Unauthenticated request returns 401 Unauthorized (got ${unauthRes.status})`);

  // 2. Test Student Access Rejection
  logger.info('\nTest 2: Student role access rejection');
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

  const studentAdminRes = await fetch(`${BASE_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(studentAdminRes.status === 403, `Student access to /admin/overview returns 403 Forbidden (got ${studentAdminRes.status})`);

  // 3. Test Super Admin Authorized Access
  logger.info('\nTest 3: Super Admin access to /admin/overview');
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

  const adminOverviewRes = await fetch(`${BASE_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(adminOverviewRes.status === 200, `Super Admin access returns 200 OK (got ${adminOverviewRes.status})`);

  const overviewData = (await adminOverviewRes.json()) as any;
  assert(overviewData.success === true, 'API response success flag is true');
  assert(Boolean(overviewData.data), 'API response data object exists');

  const { kpis, charts, recent } = overviewData.data;

  // 4. Verify Real Database Counts Against Direct PostgreSQL Queries
  logger.info('\nTest 4: Verifying KPI metrics against direct PostgreSQL queries');
  const dbStudentCount = await prisma.user.count({ where: { role: 'STUDENT' } });
  const dbInstructorCount = await prisma.instructor.count({ where: { isActive: true } });
  const dbCourseCount = await prisma.course.count();
  const dbEnrollmentCount = await prisma.enrollment.count();
  const dbActiveEnrollmentCount = await prisma.enrollment.count({ where: { enrollmentStatus: 'ACTIVE' } });
  const dbPaymentCount = await prisma.payment.count();
  const dbCompletedPaymentSum = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { paymentStatus: 'COMPLETED' },
  });
  const dbPendingPaymentCount = await prisma.payment.count({ where: { paymentStatus: 'PENDING' } });

  assert(kpis.totalStudents === dbStudentCount, `totalStudents matches database (${kpis.totalStudents} === ${dbStudentCount})`);
  assert(kpis.totalInstructors === dbInstructorCount, `totalInstructors matches database (${kpis.totalInstructors} === ${dbInstructorCount})`);
  assert(kpis.totalCourses === dbCourseCount, `totalCourses matches database (${kpis.totalCourses} === ${dbCourseCount})`);
  assert(kpis.totalEnrollments === dbEnrollmentCount, `totalEnrollments matches database (${kpis.totalEnrollments} === ${dbEnrollmentCount})`);
  assert(kpis.activeEnrollments === dbActiveEnrollmentCount, `activeEnrollments matches database (${kpis.activeEnrollments} === ${dbActiveEnrollmentCount})`);
  assert(kpis.totalPayments === dbPaymentCount, `totalPayments matches database (${kpis.totalPayments} === ${dbPaymentCount})`);
  assert(kpis.completedPaymentAmount === Number(dbCompletedPaymentSum._sum.amount || 0), `completedPaymentAmount matches database (৳${kpis.completedPaymentAmount})`);
  assert(kpis.pendingPayments === dbPendingPaymentCount, `pendingPayments matches database (${kpis.pendingPayments} === ${dbPendingPaymentCount})`);

  // 5. Verify Monthly Revenue Trends
  logger.info('\nTest 5: Verifying monthly revenue trend buckets');
  assert(Array.isArray(charts.monthlyRevenue), 'monthlyRevenue is an array');
  assert(charts.monthlyRevenue.length === 6, `monthlyRevenue contains 6 consecutive months (got ${charts.monthlyRevenue.length})`);
  const currentMonthBucket = charts.monthlyRevenue[charts.monthlyRevenue.length - 1];
  assert(currentMonthBucket.revenue >= 7999, `Current month revenue reflects real completed payment (got ৳${currentMonthBucket.revenue})`);
  assert(currentMonthBucket.transactionsCount >= 1, `Current month transactions count is >= 1 (got ${currentMonthBucket.transactionsCount})`);

  // 6. Verify Course-wise Enrollment Statistics
  logger.info('\nTest 6: Verifying course-wise enrollment distribution');
  assert(Array.isArray(charts.courseWiseEnrollments), 'courseWiseEnrollments is an array');
  assert(charts.courseWiseEnrollments.length > 0, `courseWiseEnrollments contains courses (got ${charts.courseWiseEnrollments.length})`);
  const topCourse = charts.courseWiseEnrollments[0];
  assert(topCourse.totalEnrollments >= 1, `Top course has >= 1 enrollments (got ${topCourse.totalEnrollments} for ${topCourse.title})`);

  // 7. Verify Recent Lists and Security Sanitization
  logger.info('\nTest 7: Verifying recent lists and security sanitization');
  assert(Array.isArray(recent.enrollments), 'recent.enrollments is an array');
  assert(recent.enrollments.length >= 1, `recent.enrollments contains >= 1 record (got ${recent.enrollments.length})`);
  assert(Boolean(recent.enrollments[0].student.fullName), 'Recent enrollment student fullName is populated');
  assert(Boolean(recent.enrollments[0].course.title), 'Recent enrollment course title is populated');

  assert(Array.isArray(recent.payments), 'recent.payments is an array');
  assert(recent.payments.length >= 1, `recent.payments contains >= 1 record (got ${recent.payments.length})`);
  assert(recent.payments[0].paymentStatus === 'COMPLETED', `Recent payment status is COMPLETED`);

  assert(Array.isArray(recent.registrations), 'recent.registrations is an array');
  assert(recent.registrations.length >= 1, `recent.registrations contains >= 1 student (got ${recent.registrations.length})`);
  
  // Security Check: Ensure passwordHash and sensitive tokens are NOT exposed
  const registrationKeys = Object.keys(recent.registrations[0]);
  assert(!registrationKeys.includes('passwordHash'), 'passwordHash is NOT exposed in registrations list');
  assert(!registrationKeys.includes('password'), 'password is NOT exposed in registrations list');

  // 8. Test Query Parameter Limit
  logger.info('\nTest 8: Verifying query parameter limit support');
  const limitedRes = await fetch(`${BASE_URL}/admin/overview?limit=2`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const limitedData = (await limitedRes.json()) as any;
  assert(limitedRes.status === 200, 'Limited request returns 200 OK');
  assert(limitedData.data.recent.registrations.length <= 2, `Recent registrations count respects limit=2 (got ${limitedData.data.recent.registrations.length})`);

  logger.info('\n========================================================');
  logger.info(`🎉 ALL ${total} PHASE 3 ADMIN OVERVIEW ASSERTIONS PASSED (${passed}/${total})`);
  logger.info('========================================================\n');

  await prisma.$disconnect();
}

runPhase3Tests().catch(async (err) => {
  logger.error('Phase 3 Test Failed:', err);
  await prisma.$disconnect();
  process.exit(1);
});
