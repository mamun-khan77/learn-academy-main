import { ArrowLeft, Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useLanguage } from '@/hooks/useLanguage';
import { formatCount, formatTaka } from '@/lib/format';
import type { Course, Instructor } from '@/types/content';

interface CourseDetailsDialogProps {
  course: Course | null;
  instructor: Instructor | undefined;
  onClose: () => void;
  onEnroll: (course: Course) => void;
  fullPage?: boolean;
}

export function CourseDetailsDialog({
  course,
  instructor,
  onClose,
  onEnroll,
  fullPage = false,
}: CourseDetailsDialogProps) {
  const { lang, pick } = useLanguage();
  if (!course) return null;

  const title = pick(course.title_bn, course.title_en);

  const content = (
    <div className="flex flex-col gap-5">
        {course.thumbnail_url && (
          <img
            src={course.thumbnail_url}
            alt=""
            className="aspect-[16/9] w-full rounded-2xl object-cover border border-primary/15 dark:border-white/15 shadow-sm"
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">
            {course.format === 'live' ? pick('লাইভ ব্যাচ', 'Live Batch') : pick('রেকর্ডেড', 'Recorded')}
          </Badge>
          <Badge tone="neutral">{course.level}</Badge>
          <Badge tone="accent">
            <Star className="h-3 w-3 fill-accent text-accent" /> {course.rating.toFixed(1)}
          </Badge>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-primary/75 dark:text-white/75">
          {pick(course.description_bn, course.description_en)}
        </p>

        <dl className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:text-sm">
          <Info
            label={pick('ইন্সট্রাক্টর / মেন্টর', 'Instructor')}
            value={instructor ? pick(instructor.name_bn, instructor.name_en) : '-'}
          />
          <Info
            label={pick('মোট সময়কাল', 'Duration')}
            value={`${formatCount(course.duration_hours, lang)} ${pick('ঘণ্টা', 'hours')}`}
          />
          <Info
            label={pick('সর্বমোট শিক্ষার্থী', 'Enrolled Learners')}
            value={formatCount(course.total_learners, lang)}
          />
          <Info
            label={pick('বর্তমান অবশিষ্ট আসন', 'Seats Left')}
            value={formatCount(course.seats_available, lang)}
          />
        </dl>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 border-t border-primary/10 dark:border-white/10 pt-4 sm:pt-5 mt-2">
          <div>
            <p className="text-xl sm:text-2xl font-extrabold text-primary dark:text-white">
              {course.is_free ? (
                <span className="text-accent">{pick('বিনামূল্যে', 'Free')}</span>
              ) : (
                formatTaka(course.discount_price ?? course.price, lang)
              )}
            </p>
            {!course.is_free && course.discount_price !== null && (
              <p className="text-xs font-semibold text-primary/50 dark:text-white/50 line-through">
                {formatTaka(course.price, lang)}
              </p>
            )}
          </div>
          <Button variant="primary" size="lg" className="w-full sm:w-auto font-bold shadow" onClick={() => onEnroll(course)}>
            {pick('এনরোল করুন', 'Enroll Now')}
          </Button>
        </div>
      </div>
  );

  if (fullPage) {
    return (
      <section className="container-page py-6 sm:py-10">
        <article className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-surface-dark shadow-card dark:shadow-card-dark">
          <div className="flex items-center gap-3 border-b border-line dark:border-line-dark px-4 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-muted dark:text-slate-400 hover:bg-canvas dark:hover:bg-surface-elevated hover:text-ink dark:hover:text-white transition"
              aria-label={pick('ফিরে যান', 'Go back')}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="min-w-0 flex-1 truncate text-base sm:text-lg font-bold text-ink dark:text-white">
              {title}
            </h1>
          </div>
          <div className="p-4 sm:p-6 text-ink dark:text-slate-200">{content}</div>
        </article>
      </section>
    );
  }

  return (
    <Dialog open onClose={onClose} title={title} maxWidth="sm:max-w-xl">
      {content}
    </Dialog>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-primary/15 dark:border-white/15 bg-primary/5 dark:bg-white/5 p-3">
      <dt className="text-[11px] font-semibold text-primary/70 dark:text-white/70 uppercase tracking-wider">{label}</dt>
      <dd className="mt-1 font-bold text-primary dark:text-white truncate">{value}</dd>
    </div>
  );
}
