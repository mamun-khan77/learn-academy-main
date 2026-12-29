// ========================================================
// KhanAcademy Frontend - PostgreSQL Live Admin Dashboard Overview
// Phase 3: Real Database-Driven Analytics & KPIs (2026 Redesign)
// ========================================================

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  AdminOverviewData,
  getAdminOverviewApi,
} from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';
import { Button } from '@/components/ui/Button';

export function AdminOverview() {
  const { user } = useAuth();
  const { pick, lang } = useLanguage();
  const { navigate } = useRouter();

  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<'payments' | 'enrollments' | 'students'>('payments');

  const fetchOverview = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await getAdminOverviewApi(5);
      setData(response);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || pick('ড্যাশবোর্ড ডেটা লোড করতে ব্যর্থ হয়েছে।', 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (val: number) => {
    return `৳${val.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}`;
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  // Render Loading Skeleton
  if (loading && !data) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Banner Skeleton */}
        <div className="h-44 rounded-3xl bg-slate-200 dark:bg-surface-elevated" />

        {/* 6 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-surface-elevated p-4" />
          ))}
        </div>

        {/* Charts Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 rounded-2xl bg-slate-200 dark:bg-surface-elevated" />
          <div className="h-80 rounded-2xl bg-slate-200 dark:bg-surface-elevated" />
        </div>

        {/* Table Skeleton */}
        <div className="h-96 rounded-2xl bg-slate-200 dark:bg-surface-elevated" />
      </div>
    );
  }

  // Render Error State
  if (error && !data) {
    const isAuthError =
      error.toLowerCase().includes('token') ||
      error.toLowerCase().includes('expired') ||
      error.toLowerCase().includes('unauthorized') ||
      error.toLowerCase().includes('forbidden') ||
      error.toLowerCase().includes('session');

    return (
      <div className="rounded-3xl border border-danger-200 dark:border-danger-900 bg-danger-50 dark:bg-danger-950/40 p-8 text-center space-y-4 shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-100 dark:bg-danger-900/60 text-danger-600 dark:text-danger-400 mx-auto">
          {isAuthError ? <Lock className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
        </div>
        <div>
          <h3 className="text-lg font-bold text-ink dark:text-white">
            {isAuthError
              ? pick('অ্যাডমিন সেশনের মেয়াদ শেষ হয়েছে', 'Admin Session Expired')
              : pick('ডাটাবেজ সংযোগে সমস্যা হয়েছে', 'Database Connection Error')}
          </h3>
          <p className="text-xs text-ink-muted dark:text-slate-400 mt-1 max-w-md mx-auto">
            {isAuthError
              ? pick(
                  'আপনার নিরাপত্তা সেশনের মেয়াদ শেষ হয়ে গেছে। পোর্টাল পরিচালনা করতে দয়া করে পুনরায় সাইন-ইন করুন।',
                  'Your session token has expired. Please sign in again to continue accessing the admin portal.'
                )
              : error}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-1">
          {isAuthError ? (
            <a
              href="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary/90 text-white px-4 py-2 text-xs font-bold shadow-md transition"
            >
              <LogIn className="h-4 w-4" />
              {pick('পুনরায় সাইন-ইন করুন', 'Sign In Again')}
            </a>
          ) : (
            <Button
              onClick={() => fetchOverview()}
              size="sm"
              variant="primary"
              className="font-bold shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              {pick('পুনরায় চেষ্টা করুন', 'Retry Connection')}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    activeEnrollments: 0,
    totalPayments: 0,
    pendingPayments: 0,
    completedPaymentAmount: 0,
  };

  const monthlyRevenue = data?.charts?.monthlyRevenue || [];
  const courseWiseEnrollments = data?.charts?.courseWiseEnrollments || [];
  const recentPayments = data?.recent?.payments || [];
  const recentEnrollments = data?.recent?.enrollments || [];
  const recentRegistrations = data?.recent?.registrations || [];

  // Monthly Revenue Chart calculations
  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.revenue), 1000);

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Actions & Live Timestamp */}
      <div className="relative overflow-hidden rounded-3xl border border-primary bg-primary text-white p-4 sm:p-8 shadow-lift">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl min-w-0">
            <div className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-2xl bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md border border-white/20 mb-3 max-w-full">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
              <span>{isSuperAdmin ? 'Super Administrator Access' : 'Administrator Access'}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-accent mx-1" />
              <span className="text-[11px] text-white/80">PostgreSQL 18 Connected</span>
            </div>
            <h1 className="text-xl xs:text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
              {pick(`স্বাগতম, ${user?.fullName}!`, `Welcome back, ${user?.fullName}!`)}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-white/90 leading-relaxed">
              {pick(
                'Learn Academy প্ল্যাটফর্মের সার্বিক পারফরম্যান্স, শিক্ষার্থী রেজিস্ট্রেশন, কোর্স এনরোলমেন্ট এবং পেমেন্ট রাজস্বের রিয়েল-টাইম লাইভ পরিসংখ্যান।',
                'Live overview of Learn Academy platform performance, student registrations, course enrollments, and payment revenues directly from PostgreSQL.'
              )}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/admin/courses')}
                className="bg-white/15 border-white/30 text-white hover:bg-white/25 text-xs font-bold backdrop-blur-sm"
              >
                <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                {pick('কোর্স পরিচালনা', 'Manage Courses')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/admin/payments')}
                className="bg-white/15 border-white/30 text-white hover:bg-white/25 text-xs font-bold backdrop-blur-sm"
              >
                <CreditCard className="h-3.5 w-3.5 mr-1.5" />
                {pick('পেমেন্ট খতিয়ান', 'Payment Ledger')}
              </Button>
            </div>
          </div>

          {/* Refresh & Last Updated Control */}
          <div className="flex flex-col items-start md:items-end justify-center shrink-0 gap-2 border-t md:border-t-0 md:border-l border-white/15 pt-4 md:pt-0 md:pl-6">
            <button
              onClick={() => fetchOverview(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md border border-white/20 hover:bg-white/25 transition disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? pick('হালনাগাদ হচ্ছে...', 'Refreshing...') : pick('হালনাগাদ করুন', 'Refresh Live')}</span>
            </button>
            {lastUpdated && (
              <span className="text-[11px] text-white/80 font-medium">
                {pick('শেষ আপডেট:', 'Updated:')} {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 6 Real Database KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Students */}
        <div className="card card-hover p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
              {pick('মোট শিক্ষার্থী', 'Students')}
            </span>
            <div className="h-8 w-8 rounded-xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent flex items-center justify-center border border-primary/20 dark:border-accent/30">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-ink dark:text-white">{kpis.totalStudents}</p>
            <span className="text-[11px] text-accent font-semibold">
              {pick('নিবন্ধিত একাউন্ট', 'Registered')}
            </span>
          </div>
        </div>

        {/* Total Courses */}
        <div className="card card-hover p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
              {pick('মোট কোর্স', 'Courses')}
            </span>
            <div className="h-8 w-8 rounded-xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent flex items-center justify-center border border-primary/20 dark:border-accent/30">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-ink dark:text-white">{kpis.totalCourses}</p>
            <span className="text-[11px] text-accent font-semibold">
              {pick('লাইভ ও প্রি-রেকর্ডেড', 'Curriculum active')}
            </span>
          </div>
        </div>

        {/* Total Enrollments */}
        <div className="card card-hover p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
              {pick('মোট এনরোলমেন্ট', 'Enrollments')}
            </span>
            <div className="h-8 w-8 rounded-xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent flex items-center justify-center border border-primary/20 dark:border-accent/30">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-ink dark:text-white">{kpis.totalEnrollments}</p>
            <span className="text-[11px] text-accent font-semibold">
              {kpis.activeEnrollments} {pick('সক্রিয় শিক্ষার্থী', 'active now')}
            </span>
          </div>
        </div>

        {/* Total Completed Revenue */}
        <div className="card card-hover p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
              {pick('মোট রাজস্ব', 'Revenue')}
            </span>
            <div className="h-8 w-8 rounded-xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent flex items-center justify-center border border-primary/20 dark:border-accent/30">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-ink dark:text-white">
              {formatCurrency(kpis.completedPaymentAmount)}
            </p>
            <span className="text-[11px] text-accent font-semibold">
              {kpis.totalPayments} {pick('সফল পেমেন্ট', 'transactions')}
            </span>
          </div>
        </div>

        {/* Pending Payments */}
        <div className="card card-hover p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
              {pick('অপেক্ষমান পেমেন্ট', 'Pending Pay')}
            </span>
            <div className="h-8 w-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-danger-600 flex items-center justify-center border border-rose-200/50 dark:border-rose-900/40">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-ink dark:text-white">{kpis.pendingPayments}</p>
            <span className="text-[11px] text-danger-600 dark:text-danger-400 font-semibold">
              {kpis.pendingPayments > 0 ? pick('অডিট প্রয়োজন', 'Needs review') : pick('সব ক্লিয়ার', 'All cleared')}
            </span>
          </div>
        </div>

        {/* Total Active Instructors */}
        <div className="card card-hover p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
              {pick('প্রশিক্ষক', 'Instructors')}
            </span>
            <div className="h-8 w-8 rounded-xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent flex items-center justify-center border border-primary/20 dark:border-accent/30">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-ink dark:text-white">{kpis.totalInstructors}</p>
            <span className="text-[11px] text-accent font-semibold">
              {pick('অনবোর্ড ফ্যাকাল্টি', 'Faculty onboard')}
            </span>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 6-Month Monthly Revenue Bar Chart */}
        <div className="min-w-0 lg:col-span-2 card p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-ink dark:text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-accent" />
                <span>{pick('মাসিক রাজস্ব বিশ্লেষণ (বিগত ৬ মাস)', 'Monthly Revenue Trend (Last 6 Months)')}</span>
              </h3>
              <p className="text-xs text-ink-muted dark:text-slate-400 mt-0.5">
                {pick('SSLCommerz ও অন্যান্য গেটওয়ে থেকে সংগৃহীত প্রকৃত আয়', 'Actual verified payments collected')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 self-start sm:self-auto rounded-full bg-accent/15 px-2.5 py-1 text-xs font-bold text-accent border border-accent/30">
              <CheckCircle2 className="h-3 w-3" />
              <span>PostgreSQL Aggregated</span>
            </span>
          </div>

          {/* SVG Visual Bar Chart */}
          <div className="mt-6 pt-4 border-t border-line dark:border-line-dark">
            <div className="grid grid-cols-6 gap-1 xs:gap-2 sm:gap-4 items-end h-48 sm:h-52">
              {monthlyRevenue.map((bucket, idx) => {
                const heightPercent = maxRevenue > 0 ? Math.max((bucket.revenue / maxRevenue) * 100, 4) : 4;
                const isCurrentMonth = idx === monthlyRevenue.length - 1;

                return (
                  <div key={bucket.monthKey} className="flex flex-col items-center h-full justify-end group">
                    {/* Amount tooltip indicator */}
                    <div className="text-[8px] xs:text-[10px] sm:text-xs font-bold text-ink dark:text-slate-200 mb-1 transition group-hover:scale-105 text-center truncate w-full">
                      {bucket.revenue > 0 ? formatCurrency(bucket.revenue) : '৳0'}
                    </div>

                    {/* Bar */}
                    <div className="w-full max-w-[48px] bg-canvas dark:bg-surface-elevated rounded-t-xl overflow-hidden flex flex-col justify-end h-36">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full rounded-t-lg transition-all duration-500 ${
                          isCurrentMonth
                            ? 'bg-accent shadow-sm'
                            : bucket.revenue > 0
                            ? 'bg-primary dark:bg-slate-700'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    </div>

                    {/* Month Label */}
                    <div className="mt-2 text-center w-full">
                      <span className="text-[9px] xs:text-[11px] font-bold text-ink-muted dark:text-slate-400 block truncate">
                        {lang === 'bn' ? bucket.labelBn.split(' ')[0] : bucket.labelEn.split(' ')[0]}
                      </span>
                      <span className="text-[8px] xs:text-[9px] text-ink-muted dark:text-slate-500 block truncate">
                        {bucket.transactionsCount} {pick('লেনদেন', 'tx')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Course-wise Enrollment Distribution */}
        <div className="min-w-0 card p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-sm sm:text-base font-bold text-ink dark:text-white flex items-center gap-2 min-w-0">
                <BookOpen className="h-4 w-4 text-accent shrink-0" />
                <span className="truncate">{pick('জনপ্রিয় কোর্সসমূহ', 'Top Enrolled Courses')}</span>
              </h3>
              <span className="text-xs font-bold text-ink-muted dark:text-slate-400 shrink-0">
                {kpis.totalCourses} {pick('টি কোর্স', 'courses')}
              </span>
            </div>

            <div className="space-y-3.5 mt-4">
              {courseWiseEnrollments.length === 0 ? (
                <div className="text-center py-8 text-xs text-ink-muted dark:text-slate-500">
                  {pick('কোন কোর্স পাওয়া যায়নি।', 'No courses found.')}
                </div>
              ) : (
                courseWiseEnrollments.map((course) => {
                  const maxEnroll = Math.max(...courseWiseEnrollments.map((c) => c.totalEnrollments), 1);
                  const progressPct = Math.max((course.totalEnrollments / maxEnroll) * 100, 3);

                  return (
                    <div key={course.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-ink dark:text-slate-200 truncate flex-1 min-w-0">
                          {lang === 'bn' && course.titleBn ? course.titleBn : course.title}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-extrabold text-accent">
                            {course.totalEnrollments} {pick('জন', 'students')}
                          </span>
                          <span className="text-[11px] text-ink-muted dark:text-slate-400 font-semibold">
                            {formatCurrency(course.price)}
                          </span>
                        </div>
                      </div>

                      <div className="h-2 w-full rounded-full bg-canvas dark:bg-surface-elevated overflow-hidden border border-line/60 dark:border-line-dark/60">
                        <div
                          style={{ width: `${progressPct}%` }}
                          className="h-full rounded-full bg-accent transition-all duration-300"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-line dark:border-line-dark">
            <button
              onClick={() => navigate('/admin/courses')}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-accent hover:underline"
            >
              <span>{pick('সকল কোর্স বিশ্লেষণ দেখুন', 'View All Course Analytics')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Ledger Tables Section */}
      <div className="card shadow-sm overflow-hidden">
        {/* Table Filter Tabs */}
        <div className="p-4 sm:p-5 border-b border-line dark:border-line-dark flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-ink dark:text-white">
              {pick('সাম্প্রতিক প্ল্যাটফর্ম কার্যক্রম', 'Recent Platform Ledger')}
            </h3>
            <p className="text-xs text-ink-muted dark:text-slate-400 mt-0.5">
              {pick('ডাটাবেজে সংরক্ষিত সর্বশেষ লেনদেন ও শিক্ষার্থী হিস্ট্রি', 'Latest transactions and student activity')}
            </p>
          </div>

          {/* Interactive Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 bg-canvas dark:bg-surface-elevated p-1 rounded-xl border border-line dark:border-line-dark">
            <button
              onClick={() => setActiveTab('payments')}
              className={`flex-1 sm:flex-initial text-center px-2.5 xs:px-3 py-1.5 rounded-lg text-[11px] xs:text-xs font-bold transition ${
                activeTab === 'payments'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white'
              }`}
            >
              {pick('পেমেন্ট লেনদেন', 'Payments')} ({recentPayments.length})
            </button>
            <button
              onClick={() => setActiveTab('enrollments')}
              className={`flex-1 sm:flex-initial text-center px-2.5 xs:px-3 py-1.5 rounded-lg text-[11px] xs:text-xs font-bold transition ${
                activeTab === 'enrollments'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white'
              }`}
            >
              {pick('কোর্স এনরোলমেন্ট', 'Enrollments')} ({recentEnrollments.length})
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`flex-1 sm:flex-initial text-center px-2.5 xs:px-3 py-1.5 rounded-lg text-[11px] xs:text-xs font-bold transition ${
                activeTab === 'students'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white'
              }`}
            >
              {pick('নতুন শিক্ষার্থী', 'New Students')} ({recentRegistrations.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Recent Payments Table */}
        {activeTab === 'payments' && (
          <div className="overflow-x-auto">
            {recentPayments.length === 0 ? (
              <div className="text-center py-12 text-xs text-ink-muted dark:text-slate-400">
                {pick('কোনো পেমেন্ট পাওয়া যায়নি।', 'No payment records found.')}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas dark:bg-surface-elevated text-ink-muted dark:text-slate-400 uppercase tracking-wider font-bold border-b border-line dark:border-line-dark">
                  <tr>
                    <th className="py-3 px-4">{pick('শিক্ষার্থী', 'Student')}</th>
                    <th className="py-3 px-4">{pick('কোর্স', 'Course')}</th>
                    <th className="py-3 px-4">{pick('পরিমাণ', 'Amount')}</th>
                    <th className="py-3 px-4">{pick('পদ্ধতি', 'Method')}</th>
                    <th className="py-3 px-4">{pick('স্ট্যাটাস', 'Status')}</th>
                    <th className="py-3 px-4">{pick('ট্রানজেকশন আইডি', 'Transaction ID')}</th>
                    <th className="py-3 px-4">{pick('তারিখ', 'Date')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line dark:divide-line-dark">
                  {recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-primary/5 dark:hover:bg-surface-elevated/40 transition">
                      <td className="py-3.5 px-4 font-semibold text-ink dark:text-white">
                        <div>{p.student.fullName}</div>
                        <div className="text-[11px] text-ink-muted dark:text-slate-400 font-normal">
                          {p.student.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-ink dark:text-slate-200">
                        {p.course.title}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-ink dark:text-white">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent border border-primary/20 dark:border-accent/30">
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            p.paymentStatus === 'COMPLETED'
                              ? 'bg-accent/15 text-accent border border-accent/30'
                              : p.paymentStatus === 'PENDING'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/50'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/50'
                          }`}
                        >
                          {p.paymentStatus === 'COMPLETED' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          <span>{p.paymentStatus}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-ink-muted dark:text-slate-400">
                        {p.transactionId}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted dark:text-slate-400 whitespace-nowrap">
                        {formatDate(p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Recent Enrollments Table */}
        {activeTab === 'enrollments' && (
          <div className="overflow-x-auto">
            {recentEnrollments.length === 0 ? (
              <div className="text-center py-12 text-xs text-ink-muted dark:text-slate-400">
                {pick('কোনো এনরোলমেন্ট পাওয়া যায়নি।', 'No enrollment records found.')}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas dark:bg-surface-elevated text-ink-muted dark:text-slate-400 uppercase tracking-wider font-bold border-b border-line dark:border-line-dark">
                  <tr>
                    <th className="py-3 px-4">{pick('শিক্ষার্থী', 'Student')}</th>
                    <th className="py-3 px-4">{pick('কোর্স', 'Course')}</th>
                    <th className="py-3 px-4">{pick('ব্যাচ', 'Batch')}</th>
                    <th className="py-3 px-4">{pick('এনরোলমেন্ট স্ট্যাটাস', 'Enrollment Status')}</th>
                    <th className="py-3 px-4">{pick('পেমেন্ট স্ট্যাটাস', 'Payment Status')}</th>
                    <th className="py-3 px-4">{pick('প্রগ্রেস', 'Progress')}</th>
                    <th className="py-3 px-4">{pick('তারিখ', 'Date')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line dark:divide-line-dark">
                  {recentEnrollments.map((e) => (
                    <tr key={e.id} className="hover:bg-primary/5 dark:hover:bg-surface-elevated/40 transition">
                      <td className="py-3.5 px-4 font-semibold text-ink dark:text-white">
                        <div>{e.student.fullName}</div>
                        <div className="text-[11px] text-ink-muted dark:text-slate-400 font-normal">
                          {e.student.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-ink dark:text-slate-200">
                        {lang === 'bn' && e.course.titleBn ? e.course.titleBn : e.course.title}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted dark:text-slate-400">
                        {e.batch ? `Batch #${e.batch.batchNumber}` : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            e.enrollmentStatus === 'ACTIVE'
                              ? 'bg-accent/15 text-accent border border-accent/30'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/50'
                          }`}
                        >
                          {e.enrollmentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-ink dark:text-slate-300">
                          {e.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-canvas dark:bg-surface-elevated overflow-hidden border border-line/60 dark:border-line-dark/60">
                            <div
                              style={{ width: `${e.progress}%` }}
                              className="h-full bg-accent rounded-full"
                            />
                          </div>
                          <span className="font-bold text-[11px] text-ink dark:text-white">{e.progress}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted dark:text-slate-400 whitespace-nowrap">
                        {formatDate(e.enrollmentDate || e.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 3: Recent Students Table */}
        {activeTab === 'students' && (
          <div className="overflow-x-auto">
            {recentRegistrations.length === 0 ? (
              <div className="text-center py-12 text-xs text-ink-muted dark:text-slate-400">
                {pick('কোনো শিক্ষার্থী পাওয়া যায়নি।', 'No student registrations found.')}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas dark:bg-surface-elevated text-ink-muted dark:text-slate-400 uppercase tracking-wider font-bold border-b border-line dark:border-line-dark">
                  <tr>
                    <th className="py-3 px-4">{pick('শিক্ষার্থীর নাম', 'Student Name')}</th>
                    <th className="py-3 px-4">{pick('ইমেইল', 'Email')}</th>
                    <th className="py-3 px-4">{pick('মোবাইল নম্বর', 'Phone')}</th>
                    <th className="py-3 px-4">{pick('অ্যাকাউন্ট স্ট্যাটাস', 'Account Status')}</th>
                    <th className="py-3 px-4">{pick('রেজিস্ট্রেশন তারিখ', 'Joined Date')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line dark:divide-line-dark">
                  {recentRegistrations.map((s) => (
                    <tr key={s.id} className="hover:bg-primary/5 dark:hover:bg-surface-elevated/40 transition">
                      <td className="py-3.5 px-4 font-semibold text-ink dark:text-white">
                        {s.fullName}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted dark:text-slate-300 font-mono text-[11px]">
                        {s.email}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted dark:text-slate-400">
                        {s.phone || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            s.status === 'ACTIVE'
                              ? 'bg-accent/15 text-accent border border-accent/30'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/50'
                          }`}
                        >
                          <UserCheck className="h-3 w-3" />
                          <span>{s.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted dark:text-slate-400 whitespace-nowrap">
                        {formatDate(s.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
