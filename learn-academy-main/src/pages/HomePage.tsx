import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/home/Hero';
import { StatsBar } from '@/components/home/StatsBar';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { UpcomingCourses } from '@/components/home/UpcomingCourses';
import { WorkshopsSection } from '@/components/home/WorkshopsSection';
import { PromoBanner } from '@/components/home/PromoBanner';
import { FreeAndRecordedSection } from '@/components/home/FreeAndRecordedSection';
import { CorporateSection } from '@/components/home/CorporateSection';
import { Testimonials } from '@/components/home/Testimonials';
import { InstructorsSection } from '@/components/home/InstructorsSection';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { AppDownloadSection } from '@/components/home/AppDownloadSection';
import { CourseDetailsDialog } from '@/components/home/CourseDetailsDialog';
import { CourseCheckoutModal } from '@/components/checkout/CourseCheckoutModal';
import { AuthModal, type AuthModalMode } from '@/components/auth/AuthModal';
import { StudentDashboardModal } from '@/components/dashboard/StudentDashboardModal';
import { AdminDashboardModal } from '@/components/dashboard/AdminDashboardModal';
import { LeadForm } from '@/components/leads/LeadForm';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/hooks/useAuth';
import { useHomeContent } from '@/hooks/useHomeContent';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';
import type { Course, Workshop } from '@/types/content';
import type { AuthUser } from '@/lib/api';

type ActiveDialog =
  | { type: 'workshop'; workshop: Workshop }
  | { type: 'auth'; mode: AuthModalMode }
  | { type: 'studentDashboard' }
  | { type: 'adminDashboard' }
  | null;

interface PaymentNotice {
  status: string;
  trx?: string | null;
  provider?: string | null;
}

export function HomePage() {
  const { pick } = useLanguage();
  const { user } = useAuth();
  const { path, navigate } = useRouter();
  const { state, reload } = useHomeContent();
  const [dialog, setDialog] = useState<ActiveDialog>(null);
  const [paymentNotice, setPaymentNotice] = useState<PaymentNotice | null>(null);

  const content = state.status === 'ready' ? state.content : null;

  const instructorsById = useMemo(
    () => new Map(content?.instructors.map((instructor) => [instructor.id, instructor]) ?? []),
    [content],
  );
  const courseCounts = useMemo(() => {
    const counts = new Map<string, number>();
    content?.courses.forEach((course) => {
      if (course.category_id) counts.set(course.category_id, (counts.get(course.category_id) ?? 0) + 1);
    });
    return counts;
  }, [content]);

  // URL route inspection: /login, /register, /dashboard, /admin, ?payment=success
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);

    if (path.includes('/login')) {
      setDialog({ type: 'auth', mode: 'login' });
    } else if (path.includes('/register')) {
      setDialog({ type: 'auth', mode: 'register' });
    } else if (path.includes('/dashboard')) {
      if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') {
        setDialog({ type: 'adminDashboard' });
      } else {
        setDialog({ type: 'studentDashboard' });
      }
    } else if (path.includes('/admin')) {
      setDialog({ type: 'adminDashboard' });
    }

    const paymentStatus = params.get('payment');
    if (paymentStatus) {
      setPaymentNotice({
        status: paymentStatus,
        trx: params.get('trx'),
        provider: params.get('provider'),
      });
    }
  }, [user]);

  if (state.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas dark:bg-canvas-dark">
        <Loader2 className="h-8 w-8 animate-spin text-secondary-600 dark:text-emerald-400" aria-label={pick('লোড হচ্ছে', 'Loading')} />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas dark:bg-canvas-dark px-4 text-center">
        <AlertCircle className="h-10 w-10 text-danger-600" />
        <p className="text-lg font-bold text-ink dark:text-white">
          {pick('কনটেন্ট লোড করা যায়নি', 'We could not load the page')}
        </p>
        <p className="text-sm text-ink-muted dark:text-slate-300">
          {pick('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', 'Check your connection and try again.')}
        </p>
        <Button variant="primary" onClick={reload}>
          {pick('আবার চেষ্টা করুন', 'Try again')}
        </Button>
      </div>
    );
  }

  const closeDialog = () => setDialog(null);
  const liveCourses = content.courses.filter((course) => course.format === 'live');
  const featured = content.courses.filter((course) => course.is_featured);
  const activePromotion = content.promotions[0] ?? null;

  const courseRoute = path.match(/^\/courses\/([^/]+)(?:\/(enroll))?\/?$/i);
  let routeCourseId: string | null = null;
  if (courseRoute) {
    try {
      routeCourseId = decodeURIComponent(courseRoute[1]);
    } catch {
      routeCourseId = null;
    }
  }
  const routeCourse = routeCourseId
    ? content.courses.find((course) => course.id === routeCourseId) ?? null
    : null;
  const isEnrollPage = courseRoute?.[2]?.toLowerCase() === 'enroll';
  const isCourseRoute = Boolean(courseRoute);
  const courseDetailsPath = (course: Course) => `/courses/${encodeURIComponent(course.id)}`;
  const openDetails = (course: Course) => navigate(courseDetailsPath(course));
  const openEnroll = (course: Course) => navigate(`${courseDetailsPath(course)}/enroll`);

  const detailsInstructor = routeCourse
    ? instructorsById.get(routeCourse.instructor_id ?? '')
    : undefined;

  // Handle post-login redirection based on user role
  const handleAuthSuccess = (authUser: AuthUser) => {
    if (authUser.role === 'SUPER_ADMIN' || authUser.role === 'ADMIN') {
      setDialog({ type: 'adminDashboard' });
    } else {
      setDialog({ type: 'studentDashboard' });
    }
  };

  const handleOpenDashboard = () => {
    if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') {
      setDialog({ type: 'adminDashboard' });
    } else {
      setDialog({ type: 'studentDashboard' });
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-canvas-dark text-primary dark:text-white transition-colors duration-200">
      <Navbar
        courses={content.courses}
        categories={content.categories}
        onSelectCourse={openDetails}
        onOpenAuth={(mode) => setDialog({ type: 'auth', mode })}
        onOpenDashboard={handleOpenDashboard}
      />

      {/* Payment Feedback Banner */}
      {paymentNotice && (
        <div
          className={`border-b px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold transition ${paymentNotice.status === 'success'
              ? 'bg-accent/10 text-accent border-accent/20'
              : paymentNotice.status === 'cancelled'
                ? 'bg-primary/10 text-primary border-primary/20 dark:bg-white/10 dark:text-white'
                : 'bg-danger-50 dark:bg-danger-950/40 text-danger-600 dark:text-danger-300 border-danger-200 dark:border-danger-800'
            }`}
        >
          <div className="container-page flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-start sm:items-center gap-2 text-left min-w-0">
              {paymentNotice.status === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-success-600 shrink-0 mt-0.5 sm:mt-0" />
              ) : paymentNotice.status === 'cancelled' ? (
                <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-danger-600 shrink-0 mt-0.5 sm:mt-0" />
              )}
              <span className="break-words min-w-0">
                {paymentNotice.status === 'success'
                  ? pick(
                    `আপনার পেমেন্ট সফল হয়েছে! (ট্রানজেকশন: ${paymentNotice.trx || 'যাচাইকৃত'})। কোর্স এক্সেস সক্রিয় করা হয়েছে।`,
                    `Payment successful! (Transaction: ${paymentNotice.trx || 'Verified'}). Your course access is active.`
                  )
                  : paymentNotice.status === 'cancelled'
                    ? pick('আপনি পেমেন্ট প্রক্রিয়া বাতিল করেছেন।', 'Payment session was cancelled.')
                    : pick(
                      'পেমেন্ট সম্পন্ন করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।',
                      'Payment could not be completed. Please try again.'
                    )}
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 shrink-0">
              {paymentNotice.status === 'success' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setPaymentNotice(null);
                    handleOpenDashboard();
                  }}
                  className="h-7 text-xs px-2.5"
                >
                  {pick('কোর্স দেখুন', 'View Course')}
                </Button>
              )}
              <button
                type="button"
                onClick={() => setPaymentNotice(null)}
                aria-label="Dismiss banner"
                className="rounded-lg p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        {isCourseRoute ? (
          routeCourse ? (
            isEnrollPage ? (
              <CourseCheckoutModal
                open
                fullPage
                course={routeCourse}
                onClose={() => navigate(courseDetailsPath(routeCourse))}
              />
            ) : (
              <CourseDetailsDialog
                course={routeCourse}
                instructor={detailsInstructor}
                fullPage
                onClose={() => navigate('/')}
                onEnroll={openEnroll}
              />
            )
          ) : (
            <section className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-4 py-12 text-center">
              <AlertCircle className="h-10 w-10 text-ink-muted" />
              <h1 className="text-xl font-bold text-ink dark:text-white">
                {pick('কোর্সটি খুঁজে পাওয়া যায়নি', 'Course not found')}
              </h1>
              <Button variant="primary" onClick={() => navigate('/')}>
                {pick('কোর্সসমূহে ফিরে যান', 'Back to courses')}
              </Button>
            </section>
          )
        ) : (
          <>
            <Hero
              featured={featured.length > 0 ? featured : content.courses}
              onSelectCourse={openDetails}
            />
            <StatsBar stats={content.stats} />
            <CategoryGrid categories={content.categories} courseCounts={courseCounts} />
            <UpcomingCourses
              courses={liveCourses}
              categories={content.categories}
              instructors={content.instructors}
              onViewDetails={openDetails}
              onEnroll={openEnroll}
            />
            <WorkshopsSection
              workshops={content.workshops}
              instructors={content.instructors}
              onRegister={(workshop) => setDialog({ type: 'workshop', workshop })}
            />
            <PromoBanner promotion={activePromotion} />
            <FreeAndRecordedSection courses={content.courses} onWatch={openDetails} />
            <CorporateSection />
            <Testimonials testimonials={content.testimonials} />
            <InstructorsSection instructors={content.instructors} courses={content.courses} />
            <WhyChooseUs />
            <AppDownloadSection />
          </>
        )}
      </main>
      <Footer categories={content.categories} />

      {/* Authentication Modal (Login / Register) */}
      <AuthModal
        open={dialog?.type === 'auth'}
        initialMode={dialog?.type === 'auth' ? dialog.mode : 'login'}
        onClose={closeDialog}
        onSuccess={handleAuthSuccess}
      />

      {/* Student Learning Dashboard */}
      <StudentDashboardModal
        open={dialog?.type === 'studentDashboard'}
        onClose={closeDialog}
        onBrowseCourses={() => {
          const el = document.getElementById('upcoming');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Admin Control Panel */}
      <AdminDashboardModal
        open={dialog?.type === 'adminDashboard'}
        onClose={closeDialog}
      />

      {/* Workshop Registration Modal */}
      <Dialog
        open={dialog?.type === 'workshop'}
        onClose={closeDialog}
        title={pick('ওয়ার্কশপে রেজিস্ট্রেশন', 'Register for the workshop')}
      >
        {dialog?.type === 'workshop' && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-ink-muted">{pick(dialog.workshop.title_bn, dialog.workshop.title_en)}</p>
            <LeadForm
              kind="workshop_registration"
              workshopId={dialog.workshop.id}
              submitLabel={pick('ফ্রি রেজিস্ট্রেশন নিশ্চিত করুন', 'Confirm free registration')}
              successMessage={pick('রেজিস্ট্রেশন সম্পন্ন হয়েছে!', 'You are registered!')}
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
