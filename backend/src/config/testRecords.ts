// ========================================================
// Test Suite: Data Records & Management Center Backend Service
// ========================================================

import { adminRecordsService } from '../modules/admin/records.service';
import { prisma } from './database';
import { Role } from '@prisma/client';

async function runTests() {
  console.log('--- STARTING DATA RECORDS TEST SUITE ---');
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

  const dbAdmin = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' },
  });

  const mockAdminUser = {
    id: dbAdmin?.id || 'test-admin-id',
    email: dbAdmin?.email || 'superadmin@khanacademy.edu.bd',
    role: dbAdmin?.role || Role.SUPER_ADMIN,
  };

  // 1. Stats
  console.log('\n--- 1. Testing Database Stats ---');
  const stats = await adminRecordsService.getDatabaseStats();
  assert(stats.overview.totalRecords >= 40, 'Total database records >= 40');
  assert(stats.models.courses.total === 12, '12 courses in PostgreSQL');
  assert(stats.models.instructors.total === 6, '6 instructors in PostgreSQL');
  assert(stats.models.categories.total === 8, '8 categories in PostgreSQL');
  assert(stats.models.testimonials.total === 10, '10 testimonials in PostgreSQL');

  // 2. Fetch list for all 9 entities
  console.log('\n--- 2. Testing Entity Listing & Redaction ---');
  const entities = [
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

  for (const ent of entities) {
    const res = await adminRecordsService.getRecords(ent, {
      page: 1,
      limit: 5,
      sortOrder: 'desc',
      includeDeleted: false,
    });
    assert(Array.isArray(res.records), `Entity '${ent}' returned array of records`);
    assert(res.pagination.total >= 0, `Entity '${ent}' returned pagination total`);

    if (ent === 'users' && res.records.length > 0) {
      assert(res.records[0].passwordHash === undefined, 'User record passwordHash is stripped');
    }
  }

  // 3. Search & Filter
  console.log('\n--- 3. Testing Search & Filtering ---');
  const courseSearch = await adminRecordsService.getRecords('courses', {
    page: 1,
    limit: 10,
    search: 'React',
    sortOrder: 'desc',
    includeDeleted: false,
  });
  assert(courseSearch.records.length >= 1, 'Search for "React" returns courses');

  // 4. Detail View with relations
  console.log('\n--- 4. Testing Record Details with Deep Relations ---');
  const sampleCourse = courseSearch.records[0];
  const courseDetails = await adminRecordsService.getRecordById('courses', sampleCourse.id);
  assert(courseDetails.title !== undefined, 'Course detail returned title');
  assert(Array.isArray(courseDetails.batches), 'Course detail includes batches array');
  assert(courseDetails.category !== undefined, 'Course detail includes category relation');

  // 5. Create, Update, Delete with Audit Log (using CorporateLead)
  console.log('\n--- 5. Testing CRUD & Audit Trail ---');
  const createdLead = await adminRecordsService.createRecord(
    'leads',
    {
      name: 'Test Enterprise Corp',
      phone: '+8801700998877',
      email: 'hr@testenterprise.com',
      companyName: 'Test Enterprise Ltd',
      teamSize: 25,
      requirements: 'Need full-stack training for 25 engineers',
      status: 'NEW',
    },
    mockAdminUser,
    '127.0.0.1',
    'TestRunner'
  );

  assert(createdLead.id !== undefined, 'Created lead successfully');
  assert(createdLead.companyName === 'Test Enterprise Ltd', 'Lead company name matches');

  // Update
  const updatedLead = await adminRecordsService.updateRecord(
    'leads',
    createdLead.id,
    {
      status: 'CONTACTED',
      notes: 'Initial outreach call scheduled for Tuesday',
    },
    mockAdminUser,
    '127.0.0.1',
    'TestRunner'
  );
  assert(updatedLead.status === 'CONTACTED', 'Lead status updated to CONTACTED');

  // Delete
  const delRes = await adminRecordsService.deleteRecord(
    'leads',
    createdLead.id,
    mockAdminUser,
    '127.0.0.1',
    'TestRunner'
  );
  assert(delRes.success === true, 'Lead deleted successfully');

  // Verify Audit Log was recorded
  const auditLogs = await prisma.auditLog.findMany({
    where: { entity: 'leads', entityId: createdLead.id },
  });
  assert(auditLogs.length >= 3, 'Audit logs recorded for CREATE, UPDATE, and DELETE');

  // 6. Payment Immutability Safeguard
  console.log('\n--- 6. Testing Payment Financial Protection ---');
  const samplePayment = await prisma.payment.findFirst({
    where: { paymentStatus: 'COMPLETED' },
  });

  if (samplePayment) {
    try {
      await adminRecordsService.deleteRecord(
        'payments',
        samplePayment.id,
        mockAdminUser,
        '127.0.0.1',
        'TestRunner'
      );
      assert(false, 'Deleting completed payment should have thrown an error');
    } catch (err: any) {
      assert(
        err.message.includes('immutable') || err.message.includes('cannot be deleted'),
        'Completed payment deletion is blocked with immutability safeguard'
      );
    }
  }

  // 7. CSV Export
  console.log('\n--- 7. Testing CSV Export ---');
  const csvData = await adminRecordsService.exportCsv('courses', {
    page: 1,
    limit: 10,
    sortOrder: 'desc',
    includeDeleted: false,
  });
  assert(typeof csvData === 'string', 'CSV data is a string');
  assert(csvData.includes('title'), 'CSV contains title header');
  assert(csvData.split('\n').length >= 5, 'CSV contains multiple rows');

  console.log(`\n========================================================`);
  console.log(`🎉 ALL ${passed}/${total} DATA RECORDS TESTS PASSED!`);
  console.log(`========================================================`);

  await prisma.$disconnect();
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
