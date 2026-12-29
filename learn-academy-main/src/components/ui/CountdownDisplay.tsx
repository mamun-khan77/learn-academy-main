import { useLanguage } from '@/hooks/useLanguage';
import type { CountdownParts } from '@/hooks/useCountdown';

interface CountdownDisplayProps {
  parts: CountdownParts;
  tone?: 'light' | 'dark';
}

export function CountdownDisplay({ parts, tone = 'light' }: CountdownDisplayProps) {
  const { lang } = useLanguage();
  const units = [
    { value: parts.days, label: lang === 'bn' ? 'দিন' : 'Days' },
    { value: parts.hours, label: lang === 'bn' ? 'ঘণ্টা' : 'Hrs' },
    { value: parts.minutes, label: lang === 'bn' ? 'মিনিট' : 'Min' },
    { value: parts.seconds, label: lang === 'bn' ? 'সেকেন্ড' : 'Sec' },
  ];

  const boxClass =
    tone === 'dark'
      ? 'bg-white/10 text-white border border-white/20'
      : 'bg-primary/5 dark:bg-white/10 text-primary dark:text-accent border border-primary/15 dark:border-white/15';
  const labelClass = tone === 'dark' ? 'text-white/75' : 'text-primary/70 dark:text-white/75';

  return (
    <div className="flex gap-1.5 xs:gap-2 sm:gap-3">
      {units.map((unit) => (
        <div
          key={unit.label}
          className={`flex min-w-[2.85rem] xs:min-w-[3.25rem] sm:min-w-[3.75rem] flex-col items-center rounded-xl sm:rounded-2xl px-1.5 xs:px-2 sm:px-2.5 py-1.5 xs:py-2 sm:py-2.5 shadow-sm ${boxClass}`}
        >
          <span className="text-lg xs:text-xl sm:text-2xl font-extrabold tabular-nums leading-none">
            {String(unit.value).padStart(2, '0')}
          </span>
          <span className={`mt-1 sm:mt-1.5 text-[9px] xs:text-[10px] font-bold uppercase tracking-wider ${labelClass}`}>
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
