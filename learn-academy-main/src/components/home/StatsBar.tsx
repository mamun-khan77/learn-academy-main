import { useLanguage } from '@/hooks/useLanguage';
import { formatCount } from '@/lib/format';
import type { SiteStat } from '@/types/content';

export function StatsBar({ stats }: { stats: SiteStat[] }) {
  const { lang, pick } = useLanguage();
  return (
    <section
      aria-label={pick('পরিসংখ্যান', 'Statistics')}
      className="border-y border-primary/10 dark:border-white/10 bg-white dark:bg-canvas-dark transition-colors"
    >
      <dl className="container-page grid grid-cols-2 gap-3 sm:gap-6 py-6 sm:py-10 lg:grid-cols-4">
        {stats.map((stat, idx) => (
          <div
            key={stat.key}
            className={`flex flex-col items-center text-center p-2 xs:p-3 sm:p-4 rounded-xl sm:rounded-2xl transition hover:bg-primary/5 dark:hover:bg-white/5 ${
              idx < stats.length - 1 ? 'lg:border-r lg:border-primary/10 dark:lg:border-white/10' : ''
            }`}
          >
            <dd className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-extrabold tabular-nums tracking-tight text-accent">
              {formatCount(stat.value, lang)}+
            </dd>
            <dt className="mt-1 sm:mt-1.5 text-[11px] xs:text-xs sm:text-sm font-semibold text-primary/70 dark:text-white/70 leading-snug">
              {pick(stat.label_bn, stat.label_en)}
            </dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
