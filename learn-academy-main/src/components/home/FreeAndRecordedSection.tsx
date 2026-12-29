import { useState } from 'react';
import { Clock, PlayCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/hooks/useLanguage';
import { formatCount } from '@/lib/format';
import type { Course } from '@/types/content';

interface FreeAndRecordedSectionProps {
  courses: Course[];
  onWatch: (course: Course) => void;
}

type TabKey = 'recorded' | 'free' | 'crash' | 'recent';

const TABS: { key: TabKey; bn: string; en: string }[] = [
  { key: 'free', bn: 'ফ্রি কোর্স', en: 'Free courses' },
  { key: 'recorded', bn: 'রেকর্ডেড ক্লাস', en: 'Recorded classes' },
  { key: 'crash', bn: 'ক্র্যাশ কোর্স', en: 'Crash courses' },
  { key: 'recent', bn: 'নতুন যোগ হয়েছে', en: 'Recently added' },
];

const RECENT_LIMIT = 4;

export function FreeAndRecordedSection({ courses, onWatch }: FreeAndRecordedSectionProps) {
  const { lang, pick } = useLanguage();
  const [tab, setTab] = useState<TabKey>('free');

  const list = courses.filter((course) => {
    switch (tab) {
      case 'recorded':
        return course.format === 'recorded';
      case 'free':
        return course.is_free;
      case 'crash':
        return course.is_crash_course;
      case 'recent':
        return true;
    }
  });
  const visible = tab === 'recent' ? list.slice(0, RECENT_LIMIT) : list;

  return (
    <section id="free-recorded" className="scroll-mt-24 border-y border-primary/10 dark:border-white/10 bg-white dark:bg-canvas-dark py-12 sm:py-20 lg:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow={pick('নিজের গতিতে শিখুন', 'Self-Paced Learning')}
          title={pick('রেকর্ডেড ক্লাস ও ফ্রি কোর্সসমূহ', 'Recorded masterclasses & free courses')}
          description={pick(
            'যেকোনো সময়, যেকোনো ডিভাইস থেকে সম্পূর্ণ বিনামূল্যে বা নামমাত্র মূল্যে শিখুন সেরা রিসোর্স থেকে।',
            'Learn anytime, anywhere at your own pace from high quality curriculum completely free or affordable rates.',
          )}
        />

        {/* Tab Filters */}
        <div
          role="tablist"
          aria-label={pick('কোর্সের ধরন', 'Course types')}
          className="mb-6 sm:mb-8 flex flex-wrap gap-2"
        >
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`rounded-xl px-3 sm:px-4 py-2 text-xs font-bold max-w-full transition-all duration-150 ${
                tab === item.key
                  ? 'bg-primary text-white shadow-sm border border-primary'
                  : 'border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent hover:text-accent'
              }`}
            >
              {pick(item.bn, item.en)}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="card px-6 py-12 text-center text-primary/70 dark:text-white/70">
            {pick('এই ক্যাটাগরিতে এখনো কোনো কোর্স নেই।', 'No courses in this group yet.')}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {visible.map((course) => (
              <article key={course.id} className="card card-hover group flex flex-col overflow-hidden bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
                <div className="relative aspect-[16/10] overflow-hidden bg-primary/5 dark:bg-white/5">
                  {course.thumbnail_url && (
                    <img
                      src={course.thumbnail_url}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute left-3 top-3">
                    {course.is_free ? (
                      <Badge tone="accent">{pick('ফ্রি', 'Free')}</Badge>
                    ) : (
                      <Badge tone="primary">{pick('রেকর্ডেড', 'Recorded')}</Badge>
                    )}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-primary dark:text-white group-hover:text-accent transition-colors">
                    {pick(course.title_bn, course.title_en)}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-primary/70 dark:text-white/70">
                    {pick(course.description_bn, course.description_en)}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-primary/70 dark:text-white/70 mt-auto pt-2">
                    <Clock className="h-3.5 w-3.5 text-accent" />
                    {formatCount(course.duration_hours, lang)} {pick('ঘণ্টা', 'hours')}
                  </p>
                  <Button variant="outline" size="sm" className="mt-2 w-full gap-2 font-bold" onClick={() => onWatch(course)}>
                    <PlayCircle className="h-4 w-4 text-accent" />
                    {pick('এখনই দেখুন', 'Watch Now')}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
