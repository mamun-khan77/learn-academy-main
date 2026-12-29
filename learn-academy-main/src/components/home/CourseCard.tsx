import type { ReactNode } from 'react';
import { Armchair, CalendarDays, Clock, Star, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useCountdown } from '@/hooks/useCountdown';
import { useLanguage } from '@/hooks/useLanguage';
import { discountPercent, formatCount, formatDate, formatTaka } from '@/lib/format';
import type { Course, Instructor } from '@/types/content';

interface CourseCardProps {
  course: Course;
  instructor: Instructor | undefined;
  onViewDetails: (course: Course) => void;
  onEnroll: (course: Course) => void;
}

const LEVEL_LABEL = {
  beginner: { bn: 'বিগিনার', en: 'Beginner' },
  intermediate: { bn: 'ইন্টারমিডিয়েট', en: 'Intermediate' },
  advanced: { bn: 'অ্যাডভান্সড', en: 'Advanced' },
} as const;

export function CourseCard({ course, instructor, onViewDetails, onEnroll }: CourseCardProps) {
  const { lang, pick } = useLanguage();
  const countdown = useCountdown(course.offer_ends_at);
  const offerActive = countdown !== null && !countdown.expired;
  const discount = discountPercent(course.price, course.discount_price);
  const finalPrice = course.discount_price ?? course.price;
  const lowSeats = course.seats_available > 0 && course.seats_available <= 5;
  const title = pick(course.title_bn, course.title_en);
  const subtitle = pick(course.subtitle_bn, course.subtitle_en);
  const level = LEVEL_LABEL[course.level];

  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
      {/* Thumbnail & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-primary/5 dark:bg-white/5">
        {course.thumbnail_url && (
          <img
            src={course.thumbnail_url}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        <div className="absolute top-3 inset-x-3 z-10 flex flex-wrap items-start justify-between gap-1.5 pointer-events-none">
          <div className="flex flex-wrap gap-1.5 pointer-events-auto">
            <Badge tone="neutral">{pick(level.bn, level.en)}</Badge>
            <Badge tone="primary">
              {course.format === 'live' ? pick('লাইভ', 'Live') : pick('রেকর্ডেড', 'Recorded')}
            </Badge>
          </div>
          {discount > 0 && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white shadow-sm pointer-events-auto shrink-0">
              {formatCount(discount, lang)}% {pick('ছাড়', 'OFF')}
            </span>
          )}
        </div>
      </div>

      {/* Course Details Content */}
      <div className="flex flex-1 flex-col gap-3.5 sm:gap-4 p-4 sm:p-5">
        <div className="flex flex-col gap-1.5">
          <h3 className="line-clamp-2 text-base sm:text-lg font-bold leading-snug text-primary dark:text-white group-hover:text-accent transition-colors">
            {title}
          </h3>
          {subtitle && (
            <p className="line-clamp-1 text-xs sm:text-sm text-primary/70 dark:text-white/70">{subtitle}</p>
          )}
        </div>

        {/* Instructor */}
        {instructor && (
          <div className="flex items-center gap-2.5 pt-1 border-t border-primary/10 dark:border-white/10">
            {instructor.avatar_url && (
              <img
                src={instructor.avatar_url}
                alt=""
                className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-primary/20 dark:ring-white/20"
                loading="lazy"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-primary dark:text-white">
                {pick(instructor.name_bn, instructor.name_en)}
              </p>
              <p className="truncate text-[11px] text-primary/70 dark:text-white/70">
                {pick(instructor.designation_bn, instructor.designation_en)}
              </p>
            </div>
          </div>
        )}

        {/* Meta Stats Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs text-primary/70 dark:text-white/70">
          <Meta icon={<Clock className="h-3.5 w-3.5" />}>
            {formatCount(course.duration_hours, lang)} {pick('ঘণ্টা', 'hours')}
          </Meta>
          <Meta icon={<Users className="h-3.5 w-3.5" />}>
            {formatCount(course.total_learners, lang)} {pick('শিক্ষার্থী', 'learners')}
          </Meta>
          <Meta icon={<CalendarDays className="h-3.5 w-3.5" />}>
            {course.starts_on
              ? formatDate(`${course.starts_on}T00:00:00+06:00`, lang)
              : pick('শীঘ্রই', 'Soon')}
          </Meta>
          <Meta icon={<Armchair className="h-3.5 w-3.5" />}>
            <span className={lowSeats ? 'font-bold text-accent' : ''}>
              {pick(
                `${formatCount(course.seats_available, lang)} আসন বাকি`,
                `${formatCount(course.seats_available, lang)} seats left`,
              )}
            </span>
          </Meta>
        </div>

        {/* Rating & Batch info */}
        <div className="flex items-center justify-between gap-3 text-xs pt-2 border-t border-primary/10 dark:border-white/10">
          <span className="flex items-center gap-1 font-bold text-primary dark:text-white">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            {course.rating.toFixed(1)}
          </span>
          <span className="font-semibold text-primary/70 dark:text-white/70">
            {pick(`ব্যাচ ${String(course.batch_number).padStart(2, '0')}`, `Batch ${course.batch_number}`)}
          </span>
        </div>

        {/* Price & Action Footer */}
        <div className="mt-auto flex flex-col gap-3 border-t border-primary/10 dark:border-white/10 pt-4">
          <div className="flex flex-wrap items-end justify-between gap-2.5">
            <div className="flex flex-col">
              {course.is_free ? (
                <span className="text-xl font-extrabold text-accent">
                  {pick('বিনামূল্যে', 'Free')}
                </span>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-extrabold text-primary dark:text-white">
                    {formatTaka(finalPrice, lang)}
                  </span>
                  {discount > 0 && (
                    <span className="text-xs font-semibold text-primary/50 dark:text-white/50 line-through">
                      {formatTaka(course.price, lang)}
                    </span>
                  )}
                </div>
              )}
            </div>
            {offerActive && countdown && (
              <p className="text-right text-[11px] text-primary/70 dark:text-white/70">
                {pick('অফার শেষ হতে', 'Ends in')}
                <span className="block font-bold tabular-nums text-accent text-xs">
                  {countdown.days}
                  {pick(' দিন ', 'd ')}
                  {String(countdown.hours).padStart(2, '0')}:
                  {String(countdown.minutes).padStart(2, '0')}:
                  {String(countdown.seconds).padStart(2, '0')}
                </span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => onViewDetails(course)} className="px-1.5 xs:px-2.5 text-xs font-bold">
              {pick('বিস্তারিত', 'View Details')}
            </Button>
            <Button variant="primary" size="sm" onClick={() => onEnroll(course)} className="px-1.5 xs:px-2.5 text-xs font-bold">
              {pick('এনরোল করুন', 'Enroll Now')}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <span className="shrink-0 text-accent">{icon}</span>
      <span className="truncate">{children}</span>
    </div>
  );
}
