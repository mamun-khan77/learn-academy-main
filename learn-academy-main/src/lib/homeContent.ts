// ========================================================
// KhanAcademy Content Service - Powered by Backend API
// ========================================================

import { fetchApi } from '@/lib/api';
import { DEMO_HOME_CONTENT } from '@/lib/demoData';
import type {
  Category,
  Course,
  HomeContent,
  Instructor,
  Promotion,
  SiteStat,
  Testimonial,
  Workshop,
} from '@/types/content';

interface BackendHomepageData {
  hero: any;
  promotion: any;
  stats: any[];
  categories: any[];
  instructors: any[];
  courses: any[];
  featuredCourses: any[];
  popularCourses: any[];
  upcomingCourses: any[];
  freeCourses: any[];
  recordedCourses: any[];
  workshops: any[];
  testimonials: any[];
  settings: any;
}

export async function fetchHomeContent(): Promise<HomeContent> {
  try {
    // 1. Fetch live aggregated homepage data from Express / PostgreSQL backend
    const data = await fetchApi<BackendHomepageData>('/home');

    // 2. Map categories
    const categories: Category[] = (data.categories || []).map((cat: any) => ({
      id: cat.id,
      slug: cat.slug,
      name_bn: cat.nameBn || cat.name,
      name_en: cat.name,
      icon: cat.icon || 'BookOpen',
      sort_order: cat.sortOrder || 0,
    }));

    // 3. Map instructors
    const instructors: Instructor[] = (data.instructors || []).map((inst: any) => ({
      id: inst.id,
      name_bn: inst.nameBn || inst.name,
      name_en: inst.name,
      designation_bn: inst.designationBn || inst.designation,
      designation_en: inst.designation,
      expertise: Array.isArray(inst.expertise) ? inst.expertise : [],
      bio_bn: inst.biographyBn || inst.biography || '',
      bio_en: inst.biography || '',
      avatar_url: inst.profileImage || null,
      sort_order: inst.sortOrder || 0,
    }));

    // 4. Map courses with batch & pricing data
    const courses: Course[] = (data.courses || []).map((c: any) => {
      const activeBatch = c.batches && c.batches.length > 0 ? c.batches[0] : null;

      return {
        id: c.id,
        slug: c.slug,
        title_bn: c.titleBn || c.title,
        title_en: c.title,
        subtitle_bn: c.subtitleBn || c.subtitle || '',
        subtitle_en: c.subtitle || '',
        description_bn: c.descriptionBn || c.description || '',
        description_en: c.description || '',
        category_id: c.categoryId || null,
        instructor_id: c.instructorId || null,
        thumbnail_url: c.thumbnail || null,
        level: (c.difficulty ? c.difficulty.toLowerCase() : 'beginner') as Course['level'],
        format: (c.courseType === 'RECORDED' ? 'recorded' : 'live') as Course['format'],
        is_free: c.courseType === 'FREE' || Number(c.price) === 0,
        is_crash_course: Boolean(c.isCrashCourse || c.courseType === 'CRASH_COURSE'),
        price: Number(c.price) || 0,
        discount_price: c.discountPrice ? Number(c.discountPrice) : null,
        offer_ends_at: c.offerEndsAt || null,
        rating: Number(c.rating) || 4.8,
        total_learners: c.enrolledCount || 0,
        batch_number: activeBatch ? activeBatch.batchNumber : 1,
        seats_available: activeBatch ? activeBatch.availableSeats : c.availableSeats || 0,
        starts_on: activeBatch && activeBatch.startDate ? activeBatch.startDate.split('T')[0] : null,
        duration_hours: c.duration || 0,
        is_featured: Boolean(c.isFeatured),
        created_at: c.createdAt || new Date().toISOString(),
      };
    });

    // 5. Map workshops
    const workshops: Workshop[] = (data.workshops || []).map((w: any) => ({
      id: w.id,
      title_bn: w.titleBn || w.title,
      title_en: w.title,
      topic_en: w.description || '',
      instructor_id: w.mentorId || null,
      starts_at: w.date ? new Date(w.date).toISOString() : new Date().toISOString(),
      duration_minutes: w.duration || 60,
      is_live: Boolean(w.isLive || w.status === 'LIVE'),
    }));

    // 6. Map testimonials
    const testimonials: Testimonial[] = (data.testimonials || []).map((t: any) => ({
      id: t.id,
      student_name: t.studentName,
      photo_url: t.profileImage || null,
      course_name_en: 'KhanAcademy Verified Graduate',
      feedback_bn: t.testimonialBn || t.testimonial,
      feedback_en: t.testimonial,
      rating: t.rating || 5,
      employment_bn: t.designationBn || t.designation || '',
      employment_en: t.designation || '',
    }));

    // 7. Map promotional banners
    const promotions: Promotion[] = data.promotion
      ? [
          {
            id: 'promo-active',
            title_bn: data.promotion.titleBn || data.promotion.titleEn || 'স্পেশাল অফার',
            title_en: data.promotion.titleEn || 'Special Offer',
            subtitle_bn: data.promotion.subtitleBn || '',
            subtitle_en: data.promotion.subtitleEn || '',
            cta_label_bn: data.promotion.ctaLabelBn || 'কোর্স দেখুন',
            cta_label_en: data.promotion.ctaLabelEn || 'Explore Courses',
            ends_at: data.promotion.endsAt || new Date(Date.now() + 3 * 86400000).toISOString(),
          },
        ]
      : [];

    // 8. Map platform stats
    const stats: SiteStat[] = (data.stats || []).map((s: any) => ({
      key: s.key,
      label_bn: s.labelBn || s.labelEn,
      label_en: s.labelEn,
      value: Number(s.value) || 0,
      sort_order: s.sortOrder || 0,
    }));

    // If API responded with content, return live database content
    if (categories.length > 0 || courses.length > 0) {
      return {
        categories,
        instructors,
        courses,
        workshops,
        testimonials,
        promotions,
        stats,
      };
    }

    return DEMO_HOME_CONTENT;
  } catch (err) {
    console.warn('Backend API connection offline, utilizing resilient demo fallback:', err);
    return DEMO_HOME_CONTENT;
  }
}
