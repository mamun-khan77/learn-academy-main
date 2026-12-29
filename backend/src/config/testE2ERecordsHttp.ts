// ========================================================
// E2E HTTP Integration Test Suite: Admin Records Center
// ========================================================

import { prisma } from './database';
import { Role } from '@prisma/client';
import { signAccessToken } from '../modules/auth/auth.utils';

const API_BASE = 'http://localhost:5000/api/v1';

async function runE2ETests() {
  console.log('========================================================');
  console.log('🚀 RUNNING E2E HTTP DATA RECORDS TEST SUITE');
  console.log('========================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, msg: string) {
    total++;
    if (condition) {
      console.log(`✅ [PASS] ${msg}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${msg}`);
      throw new Error(`Assertion failed: ${msg}`);
    }
  }

  // 1. Get real super admin user and student user from PostgreSQL
  const superAdmin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });
  if (!superAdmin) throw new Error('No SUPER_ADMIN in database');

  const student = await prisma.user.findFirst({
    where: { role: Role.STUDENT },
  });
  if (!student) throw new Error('No STUDENT in database');

  const adminToken = signAccessToken({
    userId: superAdmin.id,
    email: superAdmin.email,
    role: superAdmin.role,
    status: superAdmin.status,
  });

  const studentToken = signAccessToken({
    userId: student.id,
    email: student.email,
    role: student.role,
    status: student.status,
  });

  // Helper fetch function
  async function apiFetch(endpoint: string, options: any = {}) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    return { status: res.status, headers: res.headers, data: json };
  }

  // TEST 1: Unauthenticated request is rejected
  console.log('--- 1. Security & Authentication Barriers ---');
  const unauthRes = await apiFetch('/admin/records/stats');
  assert(unauthRes.status === 401, 'Unauthenticated request returns 401 Unauthorized');

  // TEST 2: Student request is rejected with 403
  const studentRes = await apiFetch('/admin/records/stats', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(studentRes.status === 403, 'Student request returns 403 Forbidden');

  // TEST 3: Super Admin request returns 200 OK and real database stats
  console.log('\n--- 2. Database Record Stats Endpoint ---');
  const statsRes = await apiFetch('/admin/records/stats', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(statsRes.status === 200, 'Super Admin request returns 200 OK');
  assert(statsRes.data.success === true, 'Stats response success flag is true');
  assert(statsRes.data.data.overview.totalRecords >= 40, 'Database contains >= 40 total records');
  assert(statsRes.data.data.models.courses.total === 12, 'Stats reflects 12 live courses');
  assert(statsRes.data.data.models.instructors.total === 6, 'Stats reflects 6 live instructors');

  // TEST 4: Fetch all 10 entity lists via HTTP
  console.log('\n--- 3. Testing HTTP Entity List Endpoints ---');
  const testEntities = [
    'users',
    'instructors',
    'courses',
    'batches',
    'enrollments',
    'payments',
    'workshops',
    'testimonials',
    'leads',
    'categories',
  ];

  for (const ent of testEntities) {
    const res = await apiFetch(`/admin/records/${ent}?limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(res.status === 200, `GET /admin/records/${ent} returns 200 OK`);
    assert(Array.isArray(res.data.data), `GET /admin/records/${ent} data is an array`);
    assert(res.data.pagination !== undefined, `GET /admin/records/${ent} includes pagination metadata`);

    if (ent === 'users' && res.data.data.length > 0) {
      assert(
        res.data.data[0].passwordHash === undefined,
        `GET /admin/records/users strictly strips passwordHash`
      );
    }
  }

  // TEST 5: Search and filter via HTTP
  console.log('\n--- 4. Testing HTTP Search & Filter ---');
  const searchRes = await apiFetch('/admin/records/courses?search=Python', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(searchRes.status === 200, 'GET /admin/records/courses?search=Python returns 200 OK');
  assert(searchRes.data.data.length >= 1, 'Search for "Python" returns matching courses');

  // TEST 6: Single record details with relations
  console.log('\n--- 5. Testing HTTP Record Details with Relations ---');
  const firstCourse = searchRes.data.data[0];
  const detailRes = await apiFetch(`/admin/records/courses/${firstCourse.id}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(detailRes.status === 200, 'GET /admin/records/courses/:id returns 200 OK');
  assert(detailRes.data.data.title === firstCourse.title, 'Course title matches in details');
  assert(detailRes.data.data.category !== undefined, 'Course details includes joined category');

  // TEST 7: Full CRUD Lifecycle (Create, Update, Delete) via HTTP
  console.log('\n--- 6. Testing HTTP CRUD Lifecycle ---');
  const createLeadRes = await apiFetch('/admin/records/leads', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'E2E Test Lead',
      companyName: 'E2E Enterprises Ltd',
      phone: '+8801811223344',
      email: 'contact@e2e-enterprises.com',
      teamSize: 15,
      requirements: 'Need 15 frontend developers trained in React & TypeScript',
      status: 'NEW',
    }),
  });
  assert(createLeadRes.status === 201, 'POST /admin/records/leads returns 201 Created');
  const createdLeadId = createLeadRes.data.data.id;
  assert(createdLeadId !== undefined, 'Created lead returns new UUID');

  // Update
  const updateLeadRes = await apiFetch(`/admin/records/leads/${createdLeadId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      status: 'PROPOSAL_SENT',
      notes: 'Sent enterprise training syllabus proposal via email',
    }),
  });
  assert(updateLeadRes.status === 200, 'PATCH /admin/records/leads/:id returns 200 OK');
  assert(updateLeadRes.data.data.status === 'PROPOSAL_SENT', 'Lead status successfully updated');

  // Delete
  const deleteLeadRes = await apiFetch(`/admin/records/leads/${createdLeadId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(deleteLeadRes.status === 200, 'DELETE /admin/records/leads/:id returns 200 OK');

  // Verify deletion
  const verifyDeleteRes = await apiFetch(`/admin/records/leads/${createdLeadId}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(verifyDeleteRes.status === 404, 'Deleted lead returns 404 Not Found');

  // TEST 8: Financial Protection
  console.log('\n--- 7. Testing Financial Immutability via HTTP ---');
  const completedPayment = await prisma.payment.findFirst({
    where: { paymentStatus: 'COMPLETED' },
  });

  if (completedPayment) {
    const deletePaymentRes = await apiFetch(`/admin/records/payments/${completedPayment.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(
      deletePaymentRes.status === 403,
      'Attempt to delete COMPLETED payment is blocked with 403 Forbidden'
    );
  }

  // TEST 9: CSV Streaming Export via HTTP
  console.log('\n--- 8. Testing CSV Export via HTTP ---');
  const csvRes = await fetch(`${API_BASE}/admin/records/courses/export`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(csvRes.status === 200, 'GET /admin/records/courses/export returns 200 OK');
  assert(
    csvRes.headers.get('content-type')?.includes('text/csv') === true,
    'Export response Content-Type is text/csv'
  );
  const csvText = await csvRes.text();
  assert(csvText.includes('title'), 'CSV text contains title column header');
  assert(csvText.split('\n').length >= 10, 'CSV contains all courses');

  console.log('\n========================================================');
  console.log(`🎉 ALL ${passed}/${total} E2E HTTP INTEGRATION TESTS PASSED!`);
  console.log('========================================================\n');

  await prisma.$disconnect();
}

runE2ETests().catch((err) => {
  console.error(err);
  process.exit(1);
});
