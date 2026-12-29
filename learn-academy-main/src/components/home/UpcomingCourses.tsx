import { useMemo, useState, type ReactNode } from 'react';
import { BookOpen, Search, SlidersHorizontal } from 'lucide-react';
import { CourseCard } from '@/components/home/CourseCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import type { Category, Course, Instructor } from '@/types/content';

interface UpcomingCoursesProps {
  courses: Course[];
  categories: Category[];
  instructors: Instructor[];
  onViewDetails: (course: Course) => void;
  onEnroll: (course: Course) => void;
}

type SortKey = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'starts';

const PAGE_SIZE = 6;

export function UpcomingCourses({
  courses,
  categories,
  instructors,
  onViewDetails,
  onEnroll,
}: UpcomingCoursesProps) {
  const { pick } = useLanguage();
  const [categoryId, setCategoryId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const instructorById = useMemo(
    () => new Map(instructors.map((instructor) => [instructor.id, instructor])),
    [instructors],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = courses.filter((course) => {
      if (categoryId !== 'all' && course.category_id !== categoryId) return false;
      if (!needle) return true;
      const instructorName = instructorById.get(course.instructor_id ?? '')?.name_en ?? '';
      return [course.title_en, course.title_bn, course.subtitle_en, instructorName]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });

    const sorted = [...matches];
    sorted.sort((a, b) => {
      switch (sort) {
        case 'rating':
          return b.rating - a.rating;
        case 'price-asc':
          return (a.discount_price ?? a.price) - (b.discount_price ?? b.price);
        case 'price-desc':
          return (b.discount_price ?? b.price) - (a.discount_price ?? a.price);
        case 'starts':
          return (a.starts_on ?? '9999').localeCompare(b.starts_on ?? '9999');
        case 'popular':
        default:
          return b.total_learners - a.total_learners;
      }
    });
    return sorted;
  }, [courses, categoryId, query, sort, instructorById]);

  const visible = filtered.slice(0, visibleCount);

  const changeFilter = (apply: () => void) => {
    apply();
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section id="upcoming" className="scroll-mt-24 py-12 sm:py-20 lg:py-24 bg-white dark:bg-canvas-dark">
      <div className="container-page">
        <SectionHeading
          eyebrow={pick('লাইভ ব্যাচ', 'Live Batches')}
          title={pick('আসন্ন লাইভ কোর্সসমূহ', 'Upcoming live courses')}
          description={pick(
            'অভিজ্ঞ মেন্টরদের সাথে লাইভ ক্লাস করুন, হ্যান্ডস-অন প্রজেক্ট বানান এবং ক্যারিয়ারের জন্য প্রস্তুত হন।',
            'Learn live with experienced mentors, build industry projects, and get ready for your next career leap.',
          )}
        />

        {/* Filters and Controls */}
        <div className="mb-8 flex flex-col gap-4">
          {/* Category Chips Bar */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={categoryId === 'all'}
                onClick={() => changeFilter(() => setCategoryId('all'))}
              >
                {pick('সব কোর্স', 'All Courses')}
              </FilterChip>
              {categories.map((category) => (
                <FilterChip
                  key={category.id}
                  active={categoryId === category.id}
                  onClick={() => changeFilter(() => setCategoryId(category.id))}
                >
                  {pick(category.name_bn, category.name_en)}
                </FilterChip>
              ))}
            </div>
          </div>

          {/* Search and Sort Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="course-search-input" className="sr-only">
                {pick('কোর্স খুঁজুন', 'Search courses')}
              </label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/40 dark:text-white/40" />
              <input
                id="course-search-input"
                type="search"
                value={query}
                onChange={(event) => changeFilter(() => setQuery(event.target.value))}
                placeholder={pick('কোর্স, বিষয় বা মেন্টর খুঁজুন...', 'Search by course, topic, or mentor...')}
                className="h-11 w-full rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark pl-11 pr-4 text-xs sm:text-sm text-primary dark:text-white placeholder:text-primary/40 dark:placeholder:text-white/40 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
              <div className="flex h-11 w-full sm:w-auto items-center justify-between sm:justify-start gap-2 rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark px-3 text-xs sm:text-sm text-primary/70 dark:text-white/70 min-w-0">
                <div className="flex items-center gap-2 shrink-0">
                  <SlidersHorizontal className="h-4 w-4 text-accent shrink-0" />
                  <span className="whitespace-nowrap font-medium">{pick('সাজান:', 'Sort:')}</span>
                </div>
                <select
                  aria-label={pick('সাজানোর নিয়ম', 'Sort criteria')}
                  value={sort}
                  onChange={(event) => changeFilter(() => setSort(event.target.value as SortKey))}
                  className="min-w-0 flex-1 sm:flex-none bg-transparent font-semibold text-primary dark:text-white focus:outline-none cursor-pointer text-xs sm:text-sm text-right sm:text-left truncate"
                >
                  <option value="popular" className="dark:bg-surface-dark">{pick('জনপ্রিয়', 'Most Popular')}</option>
                  <option value="rating" className="dark:bg-surface-dark">{pick('সর্বোচ্চ রেটিং', 'Top Rated')}</option>
                  <option value="starts" className="dark:bg-surface-dark">{pick('শীঘ্রই শুরু', 'Starting Soon')}</option>
                  <option value="price-asc" className="dark:bg-surface-dark">{pick('মূল্য: কম থেকে বেশি', 'Price: Low to High')}</option>
                  <option value="price-desc" className="dark:bg-surface-dark">{pick('মূল্য: বেশি থেকে কম', 'Price: High to Low')}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Course Cards Grid */}
        {filtered.length === 0 ? (
          <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent">
              <BookOpen className="h-6 w-6" />
            </div>
            <p className="text-base font-bold text-primary dark:text-white">
              {pick('কোনো কোর্স পাওয়া যায়নি', 'No courses match your search')}
            </p>
            <p className="text-xs sm:text-sm text-primary/70 dark:text-white/70 max-w-sm">
              {pick('অনুগ্রহ করে অন্য কোনো শব্দ দিয়ে অনুসন্ধান করুন বা ক্যাটাগরি ফিল্টার পরিবর্তন করুন।', 'Try searching with another keyword or reset the category filter.')}
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  instructor={instructorById.get(course.instructor_id ?? '')}
                  onViewDetails={onViewDetails}
                  onEnroll={onEnroll}
                />
              ))}
            </div>
            {visibleCount < filtered.length && (
              <div className="mt-12 flex justify-center">
                <Button variant="outline" size="lg" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
                  {pick('আরও কোর্স দেখুন', 'Load More Courses')}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-xl px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-bold text-left max-w-full transition-all duration-150 ${
        active
          ? 'bg-primary text-white shadow-sm border border-primary'
          : 'border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent hover:text-accent'
      }`}
    >
      {children}
    </button>
  );
}
