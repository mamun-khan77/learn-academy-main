import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Loader2,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { getMyCoursesApi, type EnrolledCourseItem } from '@/lib/api';

interface StudentDashboardModalProps {
  open: boolean;
  onClose: () => void;
  onBrowseCourses?: () => void;
}

export function StudentDashboardModal({ open, onClose, onBrowseCourses }: StudentDashboardModalProps) {
  const { user, logout } = useAuth();
  const { pick } = useLanguage();

  const [enrollments, setEnrollments] = useState<EnrolledCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !user) return;
    setLoading(true);
    setError(null);

    getMyCoursesApi()
      .then((data) => {
        const items = Array.isArray(data) ? data : (data as any)?.enrollments || [];
        setEnrollments(items);
      })
      .catch((err: any) => {
        setError(err.message || pick('কোর্স তথ্য লোড করা যায়নি।', 'Failed to load enrolled courses.'));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [open, user, pick]);

  if (!open || !user) return null;

  return (
    <Dialog open={open} onClose={onClose} title={pick('আমার লার্নিং ড্যাশবোর্ড', 'My Learning Dashboard')} maxWidth="sm:max-w-2xl">
      <div className="flex flex-col gap-5 max-h-[75vh] overflow-y-auto p-1">
        {/* Student Profile Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-primary/5 dark:bg-white/5 p-3.5 sm:p-4 border border-primary/15 dark:border-white/15">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-primary text-white font-bold text-base sm:text-lg shadow-sm shrink-0">
              {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'S'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-primary dark:text-white text-sm sm:text-base truncate">{user.fullName}</h4>
                <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent border border-accent/20">
                  {pick('শিক্ষার্থী', 'Student')}
                </span>
              </div>
              <p className="text-xs text-primary/70 dark:text-white/70 truncate">{user.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              onClose();
            }}
            className="text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-950/40 text-xs font-bold self-end sm:self-auto"
            aria-label={pick('লগআউট', 'Logout')}
          >
            <LogOut className="h-4 w-4 mr-1" />
            {pick('লগআউট', 'Logout')}
          </Button>
        </div>

        {/* Enrolled Courses Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-primary dark:text-white text-sm sm:text-base flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-accent" />
            {pick('আমার এনরোল্ড কোর্সসমূহ', 'My Enrolled Courses')} ({enrollments.length})
          </h3>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-primary/70 dark:text-white/70">
            <Loader2 className="h-8 w-8 animate-spin text-accent mb-2" />
            <p className="text-xs sm:text-sm font-medium">{pick('কোর্স তালিকা লোড হচ্ছে...', 'Loading your courses...')}</p>
          </div>
        ) : error ? (
          <div className="rounded-xl bg-danger-50 dark:bg-danger-950/30 p-4 text-center text-xs sm:text-sm text-danger-700 dark:text-danger-300 border border-danger-200 dark:border-danger-800/40">
            {error}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-primary/20 dark:border-white/20 py-10 px-4 text-center bg-primary/5 dark:bg-white/5">
            <BookOpen className="h-10 w-10 text-primary/40 dark:text-white/40 mb-2 opacity-50" />
            <p className="font-bold text-primary dark:text-white text-sm">
              {pick('আপনার এখনও কোনো কোর্সে এনরোলমেন্ট নেই', 'No enrolled courses found')}
            </p>
            <p className="text-xs text-primary/70 dark:text-white/70 mt-1 max-w-sm">
              {pick(
                'আমাদের জনপ্রিয় লাইভ ও প্র্যাকটিক্যাল কোর্সসমূহ দেখুন এবং আজই শেখা শুরু করুন।',
                'Explore our live courses and start learning in-demand tech skills today.'
              )}
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-4 font-bold"
              onClick={() => {
                onClose();
                onBrowseCourses?.();
              }}
            >
              {pick('কোর্সসমূহ দেখুন', 'Browse Courses')}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {enrollments.map((item) => (
              <div
                key={item.id}
                className="card card-hover flex flex-col gap-3 p-4 bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15"
              >
                <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <h4 className="font-bold text-primary dark:text-white text-sm sm:text-base">
                      {pick(item.course.titleBn || item.course.title, item.course.title)}
                    </h4>
                    {item.course.instructor && (
                      <p className="text-xs text-primary/70 dark:text-white/70 mt-0.5">
                        {pick('প্রশিক্ষক:', 'Instructor:')} {item.course.instructor.name}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-row xs:flex-col items-center xs:items-end justify-between xs:justify-start gap-1 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.enrollmentStatus === 'ACTIVE'
                          ? 'bg-accent/10 text-accent border border-accent/20'
                          : 'bg-primary/10 text-primary border border-primary/20 dark:bg-white/10 dark:text-white'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {item.enrollmentStatus === 'ACTIVE'
                        ? pick('সক্রিয় এক্সেস', 'Active Access')
                        : pick('প্রক্রিয়াধীন', 'Pending')}
                    </span>
                    <span className="text-[10px] text-primary/70 dark:text-white/70">
                      {item.paymentStatus === 'COMPLETED'
                        ? pick('পেমেন্ট সম্পন্ন', 'Payment Completed')
                        : pick('পেমেন্ট অপেক্ষমাণ', 'Payment Pending')}
                    </span>
                  </div>
                </div>

                {item.batch && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-primary/70 dark:text-white/70 rounded-xl bg-primary/5 dark:bg-white/5 p-2.5">
                    <span className="flex items-center gap-1 font-semibold text-primary dark:text-white">
                      <Calendar className="h-3.5 w-3.5 text-accent" />
                      {pick('ব্যাচ:', 'Batch:')} {item.batch.batchName || `Batch #${item.batch.batchNumber}`}
                    </span>
                    {item.batch.classSchedule && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-primary/60 dark:text-white/60" />
                        {item.batch.classSchedule}
                      </span>
                    )}
                  </div>
                )}

                {/* Progress bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-primary/70 dark:text-white/70 mb-1">
                    <span>{pick('পাঠ অগ্রগতি', 'Lesson Progress')}</span>
                    <span className="font-bold text-primary dark:text-white">{item.progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10 dark:bg-white/10 border border-primary/15 dark:border-white/15">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-300"
                      style={{ width: `${Math.max(item.progress, 5)}%` }}
                    />
                  </div>
                </div>

                {/* Action button */}
                <div className="flex justify-end pt-1">
                  <Button variant="primary" size="sm" className="gap-1.5 font-bold shadow-sm">
                    <ExternalLink className="h-3.5 w-3.5" />
                    {pick('ক্লাস শুরু করুন', 'Enter Classroom')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
}
