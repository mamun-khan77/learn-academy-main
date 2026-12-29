import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { formatCount } from '@/lib/format';
import type { Category } from '@/types/content';
import { CategoryIcon } from '@/components/home/CategoryIcon';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface CategoryGridProps {
  categories: Category[];
  courseCounts: Map<string, number>;
}

export function CategoryGrid({ categories, courseCounts }: CategoryGridProps) {
  const { lang, pick } = useLanguage();

  return (
    <section id="categories" className="scroll-mt-24 py-16 sm:py-24 bg-white dark:bg-canvas-dark">
      <div className="container-page">
        <SectionHeading
          eyebrow={pick('টপ ক্যাটাগরি', 'Top Categories')}
          title={pick('আপনার পছন্দের ক্ষেত্র বেছে নিন', 'Choose your field of expertise')}
          description={pick(
            'সফটওয়্যার ডেভেলপমেন্ট থেকে শুরু করে ডেটা সায়েন্স ও ডিজাইন—সবকিছুই পাবেন এক প্ল্যাটফর্মে।',
            'From software engineering to data science and digital design—everything in one platform.',
          )}
        />

        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => {
            const count = courseCounts.get(category.id) ?? 0;
            return (
              <a
                key={category.id}
                href="#upcoming"
                className="card card-hover group flex flex-col gap-3.5 sm:gap-4 p-4 sm:p-6"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/5 dark:bg-white/10 text-primary dark:text-white border border-primary/15 dark:border-white/15 transition duration-200 group-hover:scale-105 group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                  <CategoryIcon name={category.icon} className="h-6 w-6" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-bold leading-tight text-primary dark:text-white sm:text-lg group-hover:text-accent transition-colors">
                    {pick(category.name_bn, category.name_en)}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-primary/70 dark:text-white/70">
                    {pick(`${formatCount(count, lang)}টি কোর্স`, `${formatCount(count, lang)} courses`)}
                  </p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-accent transition group-hover:gap-2.5">
                  {pick('এক্সপ্লোর করুন', 'Explore')}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
