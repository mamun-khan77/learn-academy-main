import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={`mb-8 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between ${
        centered ? 'text-center sm:flex-col sm:items-center' : ''
      }`}
    >
      <div className={`max-w-2xl ${centered ? 'mx-auto' : ''}`}>
        {eyebrow && (
          <span className="inline-block mb-2.5 rounded-full bg-accent/10 dark:bg-accent/20 border border-accent/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
            {eyebrow}
          </span>
        )}
        <h2 className="section-title text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary dark:text-white tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="mt-2 sm:mt-3 text-xs xs:text-sm sm:text-base leading-relaxed text-primary/70 dark:text-white/75">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
