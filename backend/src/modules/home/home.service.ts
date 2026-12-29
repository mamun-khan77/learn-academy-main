import { CourseStatus, CourseType, WorkshopStatus } from '@prisma/client';
import { prisma } from '../../config/database';

export class HomeService {
  /**
   * Optimized homepage aggregator query executing queries in parallel to eliminate N+1 bottlenecks.
   * Strictly returns only published, active, and approved public content.
   */
  public async getHomepageData() {
    const now = new Date();

    const [categories, instructors, courses, workshops, testimonials, siteSettings] =
      await Promise.all([
        // 1. Categories
        prisma.category.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        }),

        // 2. Instructors
        prisma.instructor.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        }),

        // 3. Published Courses with upcoming batch preview
        prisma.course.findMany({
          where: { status: CourseStatus.PUBLISHED },
          orderBy: { createdAt: 'desc' },
          include: {
            category: { select: { id: true, name: true, nameBn: true, slug: true, icon: true } },
            instructor: { select: { id: true, name: true, nameBn: true, designation: true, designationBn: true, profileImage: true } },
            batches: {
              where: { availableSeats: { gt: 0 } },
              orderBy: { startDate: 'asc' },
              take: 1,
            },
          },
        }),

        // 4. Upcoming & Live Workshops
        prisma.workshop.findMany({
          where: {
            status: { in: [WorkshopStatus.UPCOMING, WorkshopStatus.LIVE] },
          },
          orderBy: { date: 'asc' },
          include: {
            mentor: { select: { id: true, name: true, nameBn: true, designation: true, profileImage: true } },
          },
        }),

        // 5. Approved Testimonials
        prisma.testimonial.findMany({
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
        }),

        // 6. Dynamic Site Settings (CMS)
        prisma.siteSetting.findMany({}),
      ]);

    // Parse Site Settings
    const settingsMap = new Map<string, any>();
    for (const s of siteSettings) {
      settingsMap.set(s.key, s.value);
    }

    const heroContent = settingsMap.get('hero_content') || {
      headlineBn: 'বাংলাদেশ শিখবে, দক্ষতায় গড়বে ভবিষ্যৎ',
      headlineEn: 'Learn Industry Skills, Build Your Future with KhanAcademy',
      subtitleBn: 'দেশের শীর্ষ মেন্টরদের সাথে লাইভ কোর্স, প্র্যাকটিক্যাল প্রজেক্ট ও ক্যারিয়ার সাপোর্ট।',
      subtitleEn: 'Live interactive classes, hands-on projects, and placement assistance with top Bangladeshi mentors.',
    };

    const promotionBanner = settingsMap.get('promotional_banner') || null;
    const siteStats = settingsMap.get('site_statistics') || [
      { key: 'students', labelBn: 'মোট শিক্ষার্থী', labelEn: 'Total Students', value: 12500, sortOrder: 1 },
      { key: 'graduates', labelBn: 'সফল গ্র্যাজুয়েট', labelEn: 'Successful Graduates', value: 4800, sortOrder: 2 },
      { key: 'courses', labelBn: 'উপলব্ধ কোর্স', labelEn: 'Available Courses', value: courses.length, sortOrder: 3 },
      { key: 'instructors', labelBn: 'ইন্ডাস্ট্রি এক্সপার্ট ইন্সট্রাক্টর', labelEn: 'Industry Expert Instructors', value: instructors.length, sortOrder: 4 },
    ];

    // Filter course subsets in-memory to prevent multiple DB trips
    const featuredCourses = courses.filter((c) => c.isFeatured);
    const popularCourses = courses.filter((c) => c.isPopular);
    const freeCourses = courses.filter((c) => c.courseType === CourseType.FREE || Number(c.price) === 0);
    const upcomingCourses = courses.filter((c) => c.courseType === CourseType.LIVE);
    const recordedCourses = courses.filter((c) => c.courseType === CourseType.RECORDED || c.isCrashCourse);

    return {
      hero: heroContent,
      promotion: promotionBanner,
      stats: siteStats,
      categories,
      instructors,
      courses,
      featuredCourses,
      popularCourses,
      upcomingCourses,
      freeCourses,
      recordedCourses,
      workshops,
      testimonials,
      settings: {
        contact: settingsMap.get('contact_info') || null,
        socials: settingsMap.get('social_links') || [],
        downloads: settingsMap.get('app_download_links') || null,
        paymentMethods: settingsMap.get('payment_methods') || ['bKash', 'Nagad', 'SSLCommerz', 'Bank Transfer'],
      },
    };
  }
}

export const homeService = new HomeService();

