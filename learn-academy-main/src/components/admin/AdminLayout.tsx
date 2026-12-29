import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  CreditCard,
  FolderTree,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  MessageSquareQuote,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';
import { AdminOverview } from './AdminOverview';
import { ModulePlaceholder } from './ModulePlaceholder';
import { DataRecordsCenter } from './records/DataRecordsCenter';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';

export function AdminLayout() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { path, navigate } = useRouter();
  const { pick } = useLanguage();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Protected Admin Route Guard
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        navigate('/admin/login');
      }
    }
  }, [isAuthenticated, user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-canvas-dark text-primary dark:text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-accent" />
          <p className="text-xs font-semibold text-primary/70 dark:text-white/70">
            {pick('অ্যাডমিন অথেন্টিকেশন যাচাই করা হচ্ছে...', 'Verifying administrator access...')}
          </p>
        </div>
      </div>
    );
  }

  // Double check authorization barrier
  if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
    return null; // Will trigger redirect in useEffect
  }

  const isSuperAdmin = user.role === 'SUPER_ADMIN';

  // Render appropriate module view based on URL route
  const renderActiveModule = () => {
    const p = path.toLowerCase().replace(/\/$/, '');

    switch (p) {
      case '/admin':
      case '/admin/overview':
        return <AdminOverview />;

      case '/admin/records':
        return <DataRecordsCenter showModuleSelector={true} />;

      case '/admin/students':
        return (
          <DataRecordsCenter
            initialEntity="users"
            showModuleSelector={false}
            titleOverrideBn="শিক্ষার্থী ব্যবস্থাপনা"
            titleOverrideEn="Student Management"
          />
        );

      case '/admin/courses':
        return (
          <DataRecordsCenter
            initialEntity="courses"
            showModuleSelector={false}
            titleOverrideBn="কোর্স ব্যবস্থাপনা"
            titleOverrideEn="Course Management"
          />
        );

      case '/admin/categories':
        return (
          <DataRecordsCenter
            initialEntity="categories"
            showModuleSelector={false}
            titleOverrideBn="ক্যাটাগরি ব্যবস্থাপনা"
            titleOverrideEn="Category Management"
          />
        );

      case '/admin/batches':
        return (
          <DataRecordsCenter
            initialEntity="batches"
            showModuleSelector={false}
            titleOverrideBn="ব্যাচ ব্যবস্থাপনা"
            titleOverrideEn="Batch Management"
          />
        );

      case '/admin/enrollments':
        return (
          <DataRecordsCenter
            initialEntity="enrollments"
            showModuleSelector={false}
            titleOverrideBn="এনরোলমেন্ট ব্যবস্থাপনা"
            titleOverrideEn="Enrollment Management"
          />
        );

      case '/admin/payments':
        return (
          <DataRecordsCenter
            initialEntity="payments"
            showModuleSelector={false}
            titleOverrideBn="পেমেন্ট ও রাজস্ব ব্যবস্থাপনা"
            titleOverrideEn="Payment & Revenue Management"
          />
        );

      case '/admin/instructors':
        return (
          <DataRecordsCenter
            initialEntity="instructors"
            showModuleSelector={false}
            titleOverrideBn="ইন্সট্রাক্টর ব্যবস্থাপনা"
            titleOverrideEn="Instructor Management"
          />
        );

      case '/admin/workshops':
        return (
          <DataRecordsCenter
            initialEntity="workshops"
            showModuleSelector={false}
            titleOverrideBn="ওয়ার্কশপ ও ওয়েবিনার"
            titleOverrideEn="Workshop Management"
          />
        );

      case '/admin/testimonials':
        return (
          <DataRecordsCenter
            initialEntity="testimonials"
            showModuleSelector={false}
            titleOverrideBn="টেস্টিমোনিয়াল ব্যবস্থাপনা"
            titleOverrideEn="Testimonial Management"
          />
        );

      case '/admin/leads':
        return (
          <DataRecordsCenter
            initialEntity="leads"
            showModuleSelector={false}
            titleOverrideBn="লিডস ও ইনকোয়ারি"
            titleOverrideEn="Leads & Inquiries"
          />
        );

      case '/admin/analytics':
        return (
          <ModulePlaceholder
            titleBn="উন্নত লার্নিং অ্যানালিটিক্স"
            titleEn="Advanced Learning Analytics"
            descriptionBn="শিক্ষার্থীদের অগ্রগতি, এনগেজমেন্ট হিটম্যাপ, ব্যাচ ড্রপআউট রেট এবং বিস্তারিত পূর্বাভাস রিপোর্ট।"
            descriptionEn="Student progress tracking, engagement heatmaps, batch dropout analytics, and predictive learning reports."
            prismaModel="Enrollment / Progress"
            databaseTable="enrollments, audit_logs"
            targetPhase="Phase 5"
            icon={BarChart3}
          />
        );

      case '/admin/curriculum':
        return (
          <ModulePlaceholder
            titleBn="সিলেবাস ও কারিকুলাম বিল্ডার"
            titleEn="Curriculum & Syllabus Builder"
            descriptionBn="মডিউল, লেসন, কুইজ এবং অ্যাসাইনমেন্ট তৈরি ও ড্র্যাগ-অ্যান্ড-ড্রপ পুনর্বিন্যাস।"
            descriptionEn="Visual module hierarchy, interactive video lesson links, quizzes, and project assignment builder."
            prismaModel="Course / Module / Lesson"
            databaseTable="courses, modules"
            targetPhase="Phase 6"
            icon={Layers}
          />
        );

      case '/admin/live-classes':
        return (
          <ModulePlaceholder
            titleBn="লাইভ ক্লাস কনসোল"
            titleEn="Live Classroom Console"
            descriptionBn="জুম এবং গুগল মিট লাইভ ক্লাস ইন্টিগ্রেশন, রিয়েল-টাইম উপস্থিতি ট্র্যাকিং এবং ক্লাস রেকর্ডিং আর্কাইভ।"
            descriptionEn="Zoom/Google Meet automated link dispatch, automated attendance logging, and recording uploads."
            prismaModel="Batch / LiveClassSession"
            databaseTable="batches, class_sessions"
            targetPhase="Phase 6"
            icon={Video}
          />
        );

      case '/admin/admins':
        return isSuperAdmin ? (
          <DataRecordsCenter
            initialEntity="users"
            showModuleSelector={false}
            titleOverrideBn="অ্যাডমিন ও রোল ম্যানেজমেন্ট"
            titleOverrideEn="Admin & Role Management"
          />
        ) : (
          <div className="card p-8 text-center text-danger-600">
            <ShieldAlert className="h-10 w-10 mx-auto mb-2 text-danger-500" />
            <h3 className="font-bold text-base">
              {pick('প্রবেশাধিকার সংরক্ষিত', 'Restricted Access')}
            </h3>
            <p className="text-xs text-ink-muted mt-1">
              {pick(
                'এই সেকশনটি শুধুমাত্র প্ল্যাটফর্ম সুপার অ্যাডমিনিস্ট্রেটরদের জন্য সংরক্ষিত।',
                'This section is strictly restricted to Super Administrators.'
              )}
            </p>
          </div>
        );

      case '/admin/settings':
        return (
          <ModulePlaceholder
            titleBn="প্ল্যাটফর্ম সেটিংস ও অডিট লগ"
            titleEn="System Settings & Audit Log"
            descriptionBn="নিরাপত্তা সেটিংস, ডাটাবেজ ব্যাকআপ স্টেটাস, এসএসএলকমার্জ পরিবেশ ফ্ল্যাগ এবং অডিট হিস্টোরি।"
            descriptionEn="Platform security settings, audit logs, and gateway environment flags."
            prismaModel="SiteSetting / Audit"
            databaseTable="site_settings"
            targetPhase="Phase 7"
            icon={Settings}
            superAdminOnly
          />
        );

      default:
        return <AdminOverview />;
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-hidden bg-white dark:bg-canvas-dark text-primary dark:text-white flex transition-colors duration-200">
      {/* Collapsible Sidebar */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Body */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          collapsed={sidebarCollapsed}
          onToggleSidebar={() => setMobileSidebarOpen((o) => !o)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">{renderActiveModule()}</div>
        </main>
      </div>
    </div>
  );
}
