import { useCountdown } from '@/hooks/useCountdown';
import { useLanguage } from '@/hooks/useLanguage';
import { CountdownDisplay } from '@/components/ui/CountdownDisplay';
import { Button } from '@/components/ui/Button';
import type { Promotion } from '@/types/content';

export function PromoBanner({ promotion }: { promotion: Promotion | null }) {
  const { pick } = useLanguage();
  const countdown = useCountdown(promotion?.ends_at ?? null);

  if (!promotion || !countdown || countdown.expired) return null;

  return (
    <section aria-label={pick(promotion.title_bn, promotion.title_en)} className="container-page py-12 sm:py-16 lg:py-20">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-4 py-8 text-white shadow-lift border border-white/20 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
        <div className="relative z-10 grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-2">
          <div className="min-w-0 flex flex-col gap-4">
            <span className="w-fit rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
              {pick('সীমিত সময়ের অফার', 'Limited time offer')}
            </span>
            <h2 className="text-2xl xs:text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl tracking-tight text-white">
              {pick(promotion.title_bn, promotion.title_en)}
            </h2>
            <p className="max-w-md text-xs xs:text-sm sm:text-base leading-relaxed text-white/90">
              {pick(promotion.subtitle_bn, promotion.subtitle_en)}
            </p>
            <a href="#upcoming" className="w-full xs:w-fit pt-2">
              <Button variant="accent" size="lg" className="w-full xs:w-auto font-extrabold shadow">
                {pick(promotion.cta_label_bn, promotion.cta_label_en)}
              </Button>
            </a>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            <p className="text-xs sm:text-sm font-semibold text-white/80 uppercase tracking-wider">
              {pick('অফার শেষ হতে বাকি', 'Offer ends in')}
            </p>
            <CountdownDisplay parts={countdown} tone="dark" />
          </div>
        </div>
      </div>
    </section>
  );
}
