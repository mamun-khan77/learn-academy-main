import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/hooks/useLanguage';
import type { Testimonial } from '@/types/content';

const AUTO_ADVANCE_MS = 6000;

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const { pick } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;

  const current = testimonials[index % count];
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <section id="testimonials" className="scroll-mt-24 border-y border-primary/10 dark:border-white/10 bg-white dark:bg-canvas-dark py-12 sm:py-20 lg:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow={pick('শিক্ষার্থীদের গল্প', 'Success Stories')}
          title={pick('আমাদের সাথে যারা নিজেদের ক্যারিয়ার গড়েছেন', 'Learners who transformed their careers')}
          description={pick(
            'সফল শিক্ষার্থীদের বাস্তব অভিজ্ঞতা ও ক্যারিয়ার পরিবর্তনের অনুপ্রেরণাদায়ী গল্প।',
            'Real reviews and career growth stories from our alumni community.',
          )}
          align="center"
        />

        <div
          className="card relative mx-auto max-w-3xl p-4 xs:p-6 sm:p-10 shadow-lift dark:shadow-lift-dark bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
        >
          {/* Subtle Decorative Quote Icon */}
          <Quote className="absolute right-4 top-4 sm:right-6 sm:top-6 h-10 w-10 sm:h-16 sm:w-16 text-primary/10 dark:text-white/10 pointer-events-none" />

          <div key={current.id} className="animate-fade-up flex flex-col gap-6 relative z-10">
            {/* Star Rating */}
            <div className="flex gap-1" aria-label={`${current.rating} / 5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < current.rating
                      ? 'fill-accent text-accent'
                      : 'text-primary/15 dark:text-white/15'
                  }`}
                />
              ))}
            </div>

            {/* Testimonial Quote */}
            <blockquote className="text-base sm:text-xl font-medium leading-relaxed text-primary dark:text-white">
              “{pick(current.feedback_bn, current.feedback_en)}”
            </blockquote>

            {/* Student Info */}
            <div className="flex items-center gap-3.5 sm:gap-4 border-t border-primary/10 dark:border-white/10 pt-5 sm:pt-6">
              {current.photo_url && (
                <img
                  src={current.photo_url}
                  alt=""
                  className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-full object-cover ring-2 ring-primary/20 dark:ring-white/20"
                  loading="lazy"
                />
              )}
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base text-primary dark:text-white truncate">{current.student_name}</p>
                <p className="text-xs text-primary/70 dark:text-white/70 truncate">{current.course_name_en}</p>
                <p className="text-xs sm:text-sm font-semibold text-accent mt-0.5">
                  {pick(current.employment_bn, current.employment_en)}
                </p>
              </div>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 dark:border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={pick('মতামত বেছে নিন', 'Choose a testimonial')}>
              {testimonials.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    i === index
                      ? 'w-8 bg-primary dark:bg-accent'
                      : 'w-2.5 bg-primary/20 dark:bg-white/20 hover:bg-primary/40'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2 shrink-0">
              <NavButton label={pick('আগের মতামত', 'Previous')} onClick={() => go(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </NavButton>
              <NavButton label={pick('পরের মতামত', 'Next')} onClick={() => go(1)}>
                <ChevronRight className="h-4 w-4" />
              </NavButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function NavButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white transition-all hover:border-accent hover:text-accent"
    >
      {children}
    </button>
  );
}
