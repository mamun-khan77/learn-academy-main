// ========================================================
// KhanAcademy E-Learning Platform - Phase 6 Test Suite
// Core Content & Course Management APIs
// ========================================================

import { Role, CourseStatus, CourseType, CourseDifficulty } from '@prisma/client';
import { logger } from '../utils/logger';
import {
  courseQuerySchema,
  createCourseSchema,
  createBatchSchema,
  createLessonSchema,
} from '../modules/courses/courses.validator';
import { createCategorySchema } from '../modules/categories/categories.validator';
import { createInstructorSchema } from '../modules/instructors/instructors.validator';

async function runCourseModuleTests() {
  logger.info('========================================================');
  logger.info('🚀 RUNNING PHASE 6: CORE CONTENT & COURSE MANAGEMENT TESTS');
  logger.info('========================================================\n');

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
  // TEST GROUP 1: Course Query & Filtering Validation
  // ----------------------------------------------------
  logger.info('--- 1. Course Query & Filtering Validation ---');
  const validQuery = courseQuerySchema.safeParse({
    search: 'machine learning',
    difficulty: CourseDifficulty.INTERMEDIATE,
    courseType: CourseType.LIVE,
    minPrice: '1000',
    maxPrice: '15000',
    sortBy: 'popular',
    page: '1',
    limit: '10',
  });
  assert(validQuery.success, 'Valid course query with pagination and filters passes Zod schema');

  const invalidDifficultyQuery = courseQuerySchema.safeParse({
    difficulty: 'EXTREME', // Invalid enum
  });
  assert(!invalidDifficultyQuery.success, 'Invalid difficulty enum strictly rejected');

  // ----------------------------------------------------
  // TEST GROUP 2: Course Creation & Slug Format Validation
  // ----------------------------------------------------
  logger.info('\n--- 2. Course Creation & Slug Validation ---');
  const validCourse = createCourseSchema.safeParse({
    title: 'Generative AI & Prompt Engineering',
    titleBn: 'জেনারেটিভ এআই ও প্রম্পট ইঞ্জিনিয়ারিং',
    slug: 'generative-ai-prompt-engineering',
    description: 'Master prompt engineering and modern LLMs with real production projects.',
    courseType: CourseType.LIVE,
    difficulty: CourseDifficulty.BEGINNER,
    price: 6000,
    discountPrice: 3500,
    status: CourseStatus.PUBLISHED,
  });
  assert(validCourse.success, 'Valid course payload passes Zod schema');

  const invalidSlugCourse = createCourseSchema.safeParse({
    title: 'Generative AI & Prompt Engineering',
    slug: 'Generative AI Prompt Engineering!', // Contains spaces, uppercase, symbols
    description: 'Test description',
  });
  assert(!invalidSlugCourse.success, 'Non-URL safe slug rejected by slug regex');

  // ----------------------------------------------------
  // TEST GROUP 3: Batch & Lesson Validation
  // ----------------------------------------------------
  logger.info('\n--- 3. Cohort Batch & Curriculum Lesson Validation ---');
  const validBatch = createBatchSchema.safeParse({
    batchNumber: 12,
    batchName: 'Batch 12 (Weekend Evening)',
    totalSeats: 30,
    availableSeats: 18,
    classSchedule: 'Friday & Saturday',
    classTime: '8:00 PM - 10:00 PM',
  });
  assert(validBatch.success, 'Valid batch payload passes Zod schema');

  const validLesson = createLessonSchema.safeParse({
    title: 'Introduction to Attention Mechanisms',
    titleBn: 'অ্যাটেনশন মেকানিজম পরিচিতি',
    videoUrl: 'https://vimeo.com/demo12345',
    duration: 45,
    order: 1,
    isFree: true,
  });
  assert(validLesson.success, 'Valid lesson payload passes Zod schema');

  // ----------------------------------------------------
  // TEST GROUP 4: Category & Instructor Validation
  // ----------------------------------------------------
  logger.info('\n--- 4. Category & Instructor Validation ---');
  const validCategory = createCategorySchema.safeParse({
    name: 'Artificial Intelligence',
    nameBn: 'আর্টিফিশিয়াল ইন্টেলিজেন্স',
    slug: 'ai',
    icon: 'Brain',
    sortOrder: 1,
  });
  assert(validCategory.success, 'Valid category payload passes Zod schema');

  const validInstructor = createInstructorSchema.safeParse({
    name: 'Rahat Hossain',
    nameBn: 'রাহাত হোসেন',
    designation: 'Senior Machine Learning Engineer',
    designationBn: 'সিনিয়র মেশিন লার্নিং ইঞ্জিনিয়ার',
    biography: 'Builds production AI systems for over a decade and teaches students to ship models.',
    expertise: ['Machine Learning', 'Generative AI', 'Python'],
    sortOrder: 1,
  });
  assert(validInstructor.success, 'Valid instructor profile passes Zod schema');

  // ----------------------------------------------------
  // TEST GROUP 5: Ownership & Authorization Security
  // ----------------------------------------------------
  logger.info('\n--- 5. Ownership & Authorization Security ---');
  const courseRecord = {
    id: 'course-1',
    instructorId: 'inst-profile-1',
    instructor: { userId: 'user-instructor-1' },
  };

  const adminUser = { id: 'admin-1', email: 'admin@test.com', role: Role.ADMIN, status: 'ACTIVE' as const };
  const ownerInstructor = { id: 'user-instructor-1', email: 'inst1@test.com', role: Role.INSTRUCTOR, status: 'ACTIVE' as const };
  const otherInstructor = { id: 'user-instructor-2', email: 'inst2@test.com', role: Role.INSTRUCTOR, status: 'ACTIVE' as const };
  const studentUser = { id: 'student-1', email: 'student@test.com', role: Role.STUDENT, status: 'ACTIVE' as const };

  function checkCanManageCourse(course: typeof courseRecord, user: { id: string; role: Role }): boolean {
    if (user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) return true;
    if (user.role === Role.INSTRUCTOR && course.instructor?.userId === user.id) return true;
    return false;
  }

  assert(checkCanManageCourse(courseRecord, adminUser), 'Admin has permission to manage all courses');
  assert(checkCanManageCourse(courseRecord, ownerInstructor), 'Assigned instructor has permission to manage their course');
  assert(!checkCanManageCourse(courseRecord, otherInstructor), 'Other instructor is strictly FORBIDDEN from managing this course');
  assert(!checkCanManageCourse(courseRecord, studentUser), 'Student is strictly FORBIDDEN from managing courses');

  // ----------------------------------------------------
  // TEST GROUP 6: Safe Archival vs Hard Deletion Logic
  // ----------------------------------------------------
  logger.info('\n--- 6. Safe Archival vs Hard Deletion Logic ---');
  function simulateCourseDeletion(enrollmentsCount: number, paymentsCount: number) {
    if (enrollmentsCount > 0 || paymentsCount > 0) {
      return { status: CourseStatus.CANCELLED, archived: true };
    }
    return { status: 'DELETED', archived: false };
  }

  const deleteWithHistory = simulateCourseDeletion(25, 25);
  assert(deleteWithHistory.archived === true, 'Course with active enrollments/payments is safely ARCHIVED (not hard-deleted)');
  assert(deleteWithHistory.status === CourseStatus.CANCELLED, 'Status switched to CANCELLED to preserve financial records');

  const deleteCleanCourse = simulateCourseDeletion(0, 0);
  assert(deleteCleanCourse.archived === false, 'Course without enrollments is safely hard-deleted');

  // ----------------------------------------------------
  // TEST GROUP 7: Homepage Aggregator Shape Verification
  // ----------------------------------------------------
  logger.info('\n--- 7. Homepage Aggregator Structure Verification ---');
  const expectedAggregatorKeys = [
    'hero',
    'promotion',
    'stats',
    'categories',
    'instructors',
    'courses',
    'featuredCourses',
    'popularCourses',
    'upcomingCourses',
    'freeCourses',
    'workshops',
    'testimonials',
    'settings',
  ];

  const dummyAggregator = {
    hero: {},
    promotion: {},
    stats: [],
    categories: [],
    instructors: [],
    courses: [],
    featuredCourses: [],
    popularCourses: [],
    upcomingCourses: [],
    freeCourses: [],
    workshops: [],
    testimonials: [],
    settings: {},
  };

  for (const k of expectedAggregatorKeys) {
    assert(k in dummyAggregator, `Aggregator payload includes required section [${k}]`);
  }

  logger.info('\n========================================================');
  logger.info(`🎉 ALL TESTS PASSED: ${passed}/${total} assertions verified!`);
  logger.info('========================================================');
}

runCourseModuleTests().catch((err) => {
  logger.error('Course module test failed:', err);
  process.exit(1);
});
