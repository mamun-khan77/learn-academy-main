import { useLanguage } from '@/hooks/useLanguage';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Course, Instructor } from '@/types/content';

export function InstructorsSection({
  instructors,
  courses,
}: {
  instructors: Instructor[];
  courses: Course[];
}) {
  const { pick } = useLanguage();

  return (
    <section id="instructors" className="scroll-mt-24 py-12 sm:py-20 lg:py-24 bg-white dark:bg-canvas-dark">
      <div className="container-page">
        <SectionHeading
          eyebrow={pick('অভিজ্ঞ মেন্টরবৃন্দ', 'Expert Faculty')}
          title={pick('ইন্ডাস্ট্রি থেকে আসা সেরা ইন্সট্রাক্টর', 'Learn directly from top industry practitioners')}
          description={pick(
            'শীর্ষস্থানীয় টেক কোম্পানি, ব্যাংক এবং সফটওয়্যার হাউজে কর্মরত অভিজ্ঞদের বাস্তব অভিজ্ঞতা থেকে শিখুন।',
            'Learn from senior software engineers, architects, and designers working at top tech firms.',
          )}
        />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {instructors.map((instructor) => {
            const taught = courses.filter((course) => course.instructor_id === instructor.id);
            return (
              <article key={instructor.id} className="card card-hover flex flex-col gap-4 sm:gap-5 p-4 sm:p-6 bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
                <div className="flex items-center gap-3 sm:gap-4">
                  {instructor.avatar_url && (
                    <img
                      src={instructor.avatar_url}
                      alt={pick(instructor.name_bn, instructor.name_en)}
                      loading="lazy"
                      className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover ring-2 ring-primary/20 dark:ring-white/20 shadow-sm shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-primary dark:text-white truncate">
                      {pick(instructor.name_bn, instructor.name_en)}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-accent truncate">
                      {pick(instructor.designation_bn, instructor.designation_en)}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-primary/75 dark:text-white/75">
                  {pick(instructor.bio_bn, instructor.bio_en)}
                </p>

                {/* Skill Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {instructor.expertise.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-accent/10 border border-accent/20 px-2.5 py-1 text-xs font-semibold text-accent"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <p className="mt-auto border-t border-primary/10 dark:border-white/10 pt-4 text-xs font-medium text-primary/70 dark:text-white/70">
                  <span className="font-bold text-primary dark:text-white">{pick('কোর্সসমূহ:', 'Courses:')}</span>{' '}
                  {taught.length > 0 ? taught.map((c) => pick(c.title_bn, c.title_en)).join(', ') : '-'}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
