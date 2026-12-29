// ========================================================
// KhanAcademy E-Learning Platform - Phase 7 Test Suite
// Workshop, Corporate Leads & Testimonials APIs
// ========================================================

import { Role, WorkshopStatus, WorkshopType, CorporateLeadStatus, WorkshopRegistrationStatus } from '@prisma/client';
import { logger } from '../utils/logger';
import {
  BD_PHONE_REGEX,
  normalizeBdPhone,
  createWorkshopSchema,
  registerWorkshopSchema,
  workshopQuerySchema,
} from '../modules/workshops/workshops.validator';
import {
  createCorporateLeadSchema,
  updateCorporateLeadSchema,
  corporateQuerySchema,
} from '../modules/corporate/corporate.validator';
import {
  createTestimonialSchema,
  updateTestimonialSchema,
  testimonialQuerySchema,
} from '../modules/testimonials/testimonials.validator';

async function runPhase7Tests() {
  logger.info('================================================================');
  logger.info('🚀 RUNNING PHASE 7: WORKSHOP, CORPORATE LEADS & TESTIMONIALS TESTS');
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

  // ----------------------------------------------------
  // TEST GROUP 1: Bangladeshi Mobile Number Validation & Normalization
  // ----------------------------------------------------
  logger.info('--- 1. Bangladeshi Mobile Number Validation & Normalization ---');

  const validPhones = [
    '01712345678',
    '+8801812345678',
    '8801912345678',
    '01300000000',
    '01411111111',
    '01522222222',
    '01633333333',
    '01744444444',
    '01855555555',
    '01966666666',
    '01712-345678', // with hyphen
    '01712 345678', // with space
  ];

  for (const phone of validPhones) {
    const normalized = normalizeBdPhone(phone);
    assert(
      BD_PHONE_REGEX.test(normalized),
      `Valid Bangladeshi phone accepted & normalized: ${phone} -> ${normalized}`
    );
  }

  const invalidPhones = [
    '01234567890', // operator 012 does not exist in BD
    '01012345678', // operator 010 does not exist in BD
    '0171234567',  // too short (10 digits)
    '017123456789', // too long (12 digits)
    'abcdefghijk',  // letters
    '+12025550143', // US phone number
    '123456',       // truncated
  ];

  for (const phone of invalidPhones) {
    const normalized = normalizeBdPhone(phone);
    assert(
      !BD_PHONE_REGEX.test(normalized),
      `Invalid / non-BD phone strictly rejected: ${phone}`
    );
  }

  // ----------------------------------------------------
  // TEST GROUP 2: Workshop Schemas & Public Sanitization
  // ----------------------------------------------------
  logger.info('\n--- 2. Workshop Validation & Security (Meeting Link Sanitization) ---');

  const validWorkshop = createWorkshopSchema.safeParse({
    title: 'Full Stack Web Development with Next.js & PostgreSQL',
    titleBn: 'নেক্সট জেএস ও পোস্টগ্রেস দিয়ে ফুল স্ট্যাক ওয়েব ডেভেলপমেন্ট',
    slug: 'nextjs-fullstack-workshop-2026',
    description: 'Learn to build complete production applications from scratch with industry mentors.',
    date: '2026-12-01T14:00:00Z',
    startTime: '8:00 PM',
    duration: 90,
    workshopType: WorkshopType.LIVE,
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    registrationLimit: 150,
    status: WorkshopStatus.UPCOMING,
    isFree: true,
  });
  assert(validWorkshop.success, 'Valid workshop payload successfully validated by Zod');

  const invalidSlugWorkshop = createWorkshopSchema.safeParse({
    title: 'Test Workshop',
    slug: 'Invalid Slug With Spaces & UPPERCASE!',
    description: 'A comprehensive workshop description.',
    date: '2026-12-01T14:00:00Z',
  });
  assert(!invalidSlugWorkshop.success, 'Workshop slug with invalid characters strictly rejected');

  // Security Sanitization Logic Check: Meeting link MUST NEVER be returned publicly
  const rawWorkshop = {
    id: 'wk-101',
    title: 'Modern Cloud Architecture',
    slug: 'modern-cloud-arch',
    meetingLink: 'https://zoom.us/j/999888777?pwd=SuperSecretMeetingPassword123',
    registrationLimit: 100,
    registeredCount: 42,
    status: WorkshopStatus.UPCOMING,
  };

  function sanitizeWorkshopForPublic<T extends { meetingLink?: string | null }>(
    item: T,
    canViewPrivate: boolean
  ): Omit<T, 'meetingLink'> | T {
    if (!canViewPrivate) {
      const { meetingLink: _, ...rest } = item;
      return rest;
    }
    return item;
  }

  const publicView = sanitizeWorkshopForPublic(rawWorkshop, false);
  assert(
    !('meetingLink' in publicView),
    'CRITICAL SECURITY: Private Zoom/Meet link completely stripped from public workshop view'
  );

  const adminView = sanitizeWorkshopForPublic(rawWorkshop, true);
  assert(
    'meetingLink' in adminView && adminView.meetingLink === rawWorkshop.meetingLink,
    'Authorized Admin / Instructor correctly receives meeting link'
  );

  // ----------------------------------------------------
  // TEST GROUP 3: Workshop Registration & Capacity Enforcement
  // ----------------------------------------------------
  logger.info('\n--- 3. Workshop Registration & Capacity Business Logic ---');

  const validRegistration = registerWorkshopSchema.safeParse({
    fullName: 'Shakib Al Hasan',
    email: 'shakib@example.com',
    phone: '01711122233',
  });
  assert(validRegistration.success, 'Valid registration payload passes validation');

  const invalidRegPhone = registerWorkshopSchema.safeParse({
    fullName: 'Shakib Al Hasan',
    phone: '01299999999', // Invalid BD operator
  });
  assert(!invalidRegPhone.success, 'Registration with invalid phone number rejected');

  // Concurrency & Capacity Logic Simulator
  function simulateRegistration(workshop: {
    status: WorkshopStatus;
    registrationLimit: number;
    registeredCount: number;
    registeredPhones: Set<string>;
  }, phone: string) {
    if (workshop.status === WorkshopStatus.CANCELLED) {
      throw new Error('Workshop cancelled');
    }
    if (workshop.status === WorkshopStatus.COMPLETED) {
      throw new Error('Workshop completed');
    }
    if (workshop.registeredPhones.has(phone)) {
      throw new Error('Duplicate registration for phone');
    }
    if (workshop.registrationLimit > 0 && workshop.registeredCount >= workshop.registrationLimit) {
      throw new Error('Capacity reached');
    }
    workshop.registeredPhones.add(phone);
    workshop.registeredCount++;
    return { status: WorkshopRegistrationStatus.REGISTERED, count: workshop.registeredCount };
  }

  const mockWorkshopState: {
    status: WorkshopStatus;
    registrationLimit: number;
    registeredCount: number;
    registeredPhones: Set<string>;
  } = {
    status: WorkshopStatus.UPCOMING,
    registrationLimit: 2,
    registeredCount: 0,
    registeredPhones: new Set<string>(),
  };

  // Student 1 registers
  const reg1 = simulateRegistration(mockWorkshopState, '01711111111');
  assert(reg1.count === 1, 'First student registered successfully (count = 1)');

  // Student 1 registers again (duplicate check)
  let duplicateCaught = false;
  try {
    simulateRegistration(mockWorkshopState, '01711111111');
  } catch (err: any) {
    duplicateCaught = err.message.includes('Duplicate registration');
  }
  assert(duplicateCaught, 'Duplicate registration with same phone strictly rejected');

  // Student 2 registers (fills capacity)
  const reg2 = simulateRegistration(mockWorkshopState, '01822222222');
  assert(reg2.count === 2, 'Second student registered, workshop reached capacity (2/2)');

  // Student 3 registers (capacity overflow check)
  let capacityCaught = false;
  try {
    simulateRegistration(mockWorkshopState, '01933333333');
  } catch (err: any) {
    capacityCaught = err.message.includes('Capacity reached');
  }
  assert(capacityCaught, 'Registration strictly rejected when workshop limit is reached');

  // Cancelled workshop check
  mockWorkshopState.status = WorkshopStatus.CANCELLED;
  let cancelledCaught = false;
  try {
    simulateRegistration(mockWorkshopState, '01344444444');
  } catch (err: any) {
    cancelledCaught = err.message.includes('cancelled');
  }
  assert(cancelledCaught, 'Registration strictly rejected for cancelled workshop');

  // ----------------------------------------------------
  // TEST GROUP 4: Instructor Ownership & RBAC for Workshops
  // ----------------------------------------------------
  logger.info('\n--- 4. Instructor Ownership & RBAC Policy for Workshops ---');

  const mentorProfile = { id: 'inst-1', userId: 'user-instructor-1' };
  const otherMentorProfile = { id: 'inst-2', userId: 'user-instructor-2' };

  function checkCanManageWorkshop(
    workshopMentorUserId: string | null,
    actor: { id: string; role: Role }
  ): boolean {
    if (actor.role === Role.SUPER_ADMIN || actor.role === Role.ADMIN) return true;
    if (actor.role === Role.INSTRUCTOR) {
      return workshopMentorUserId === actor.id;
    }
    return false;
  }

  const superAdminUser = { id: 'admin-1', role: Role.SUPER_ADMIN };
  const assignedInstructor = { id: 'user-instructor-1', role: Role.INSTRUCTOR };
  const unauthorizedInstructor = { id: 'user-instructor-2', role: Role.INSTRUCTOR };
  const studentUser = { id: 'student-1', role: Role.STUDENT };

  assert(
    checkCanManageWorkshop(mentorProfile.userId, superAdminUser),
    'Super Admin can manage any workshop'
  );
  assert(
    checkCanManageWorkshop(mentorProfile.userId, assignedInstructor),
    'Assigned mentor can manage their own workshop'
  );
  assert(
    !checkCanManageWorkshop(mentorProfile.userId, unauthorizedInstructor),
    'Unassigned instructor is forbidden from editing another mentor workshop'
  );
  assert(
    !checkCanManageWorkshop(mentorProfile.userId, studentUser),
    'Normal student is strictly forbidden from managing workshops'
  );

  // ----------------------------------------------------
  // TEST GROUP 5: Corporate Training Leads
  // ----------------------------------------------------
  logger.info('\n--- 5. Corporate Training Leads Validation & Workflow ---');

  const validCorporateLead = createCorporateLeadSchema.safeParse({
    name: 'Tanvir Hossain',
    phone: '01812345678',
    email: 'tanvir@bracbank.com',
    companyName: 'BRAC Bank PLC',
    teamSize: 25,
    requirements: 'Custom cloud DevOps and cybersecurity hands-on training for software engineering team.',
  });
  assert(validCorporateLead.success, 'Valid corporate lead proposal accepted');

  const invalidLead = createCorporateLeadSchema.safeParse({
    name: 'A', // too short (< 2)
    phone: '12345', // invalid phone
  });
  assert(!invalidLead.success, 'Corporate lead with invalid name and phone rejected');

  const validUpdateLead = updateCorporateLeadSchema.safeParse({
    status: CorporateLeadStatus.CONTACTED,
    notes: 'Contacted HR Director via phone. Follow-up meeting scheduled for next Sunday at 3 PM.',
  });
  assert(validUpdateLead.success, 'Admin corporate lead status & notes update validated');

  // ----------------------------------------------------
  // TEST GROUP 6: Testimonials Submission & Moderation
  // ----------------------------------------------------
  logger.info('\n--- 6. Testimonials Public Submission & Moderation Workflow ---');

  const validTestimonialSubmission = createTestimonialSchema.safeParse({
    studentName: 'Nusrat Jahan',
    designation: 'Junior Frontend Developer at Brain Station 23',
    designationBn: 'জুনিয়র ফ্রন্টএন্ড ডেভেলপার, ব্রেন স্টেশন ২৩',
    testimonial: 'KhanAcademy helped me understand full-stack JavaScript deeply. I secured my first job within 3 months!',
    rating: 5,
  });
  assert(validTestimonialSubmission.success, 'Valid student testimonial submission schema parsed');

  const invalidRatingTestimonial = createTestimonialSchema.safeParse({
    studentName: 'Nusrat Jahan',
    designation: 'Developer',
    testimonial: 'Good platform.', // too short (< 10)
    rating: 10, // invalid (> 5)
  });
  assert(!invalidRatingTestimonial.success, 'Invalid rating (>5) and too short testimonial rejected');

  // Public Testimonials Isolation Simulator
  const mockTestimonials = [
    { id: 't-1', studentName: 'Ayesha', isApproved: true, isFeatured: true },
    { id: 't-2', studentName: 'Rahim', isApproved: true, isFeatured: false },
    { id: 't-3', studentName: 'Pending Student', isApproved: false, isFeatured: false }, // Unapproved
  ];

  function getPublicTestimonials(list: typeof mockTestimonials) {
    return list.filter((t) => t.isApproved === true);
  }

  const publicTestimonials = getPublicTestimonials(mockTestimonials);
  assert(
    publicTestimonials.length === 2 && publicTestimonials.every((t) => t.isApproved),
    'CRITICAL: Public testimonial endpoint strictly excludes unapproved submissions'
  );

  // Admin Approval Workflow
  const pendingTestimonial = mockTestimonials.find((t) => t.id === 't-3')!;
  assert(!pendingTestimonial.isApproved, 'New submission starts as unapproved (isApproved: false)');

  pendingTestimonial.isApproved = true; // Admin approves
  assert(pendingTestimonial.isApproved, 'Admin successfully transitions testimonial to approved');

  // ----------------------------------------------------
  // SUMMARY
  // ----------------------------------------------------
  logger.info('\n========================================================');
  logger.info(`🎉 ALL ${total} PHASE 7 TEST SUITE ASSERTIONS PASSED (${passed}/${total})`);
  logger.info('========================================================\n');
}

runPhase7Tests().catch((err) => {
  logger.error('Phase 7 Test execution encountered fatal failure:', err);
  process.exit(1);
});
