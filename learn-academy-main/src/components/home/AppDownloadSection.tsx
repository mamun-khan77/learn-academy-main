import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { SITE } from '@/config/site';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';

export function AppDownloadSection() {
  const { pick } = useLanguage();
  const platforms = [
    {
      key: 'android',
      icon: Smartphone,
      label: pick('অ্যান্ড্রয়েড অ্যাপ', 'Android App'),
      desc: pick('গুগল প্লে স্টোর', 'Google Play Store'),
      href: SITE.downloads.android,
    },
    {
      key: 'ios',
      icon: Tablet,
      label: pick('iOS অ্যাপ', 'iOS App'),
      desc: pick('অ্যাপল অ্যাপ স্টোর', 'Apple App Store'),
      href: SITE.downloads.ios,
    },
    {
      key: 'desktop',
      icon: Monitor,
      label: pick('ডেস্কটপ অ্যাপ', 'Desktop App'),
      desc: pick('উইন্ডোজ ও ম্যাক', 'Windows & macOS'),
      href: SITE.downloads.desktop,
    },
  ];

  return (
    <section id="download" className="scroll-mt-24 py-12 sm:py-20 lg:py-24 bg-white dark:bg-canvas-dark">
      <div className="container-page">
        <div className="card grid grid-cols-1 items-center gap-6 sm:gap-10 p-5 sm:p-8 lg:p-12 lg:grid-cols-2 shadow-lift dark:shadow-lift-dark bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
          <div className="min-w-0">
            <SectionHeading
              eyebrow={pick('মাল্টি-ডিভাইস লার্নিং', 'Cross-Platform')}
              title={pick('যেকোনো ডিভাইস থেকে সুবিধামতো শিখুন', 'Learn seamlessly from any device')}
              description={pick(
                'অফলাইন ভিডিও সেভিং, লাইভ ক্লাস রিমাইন্ডার এবং নির্বিঘ্ন ইউজার ইন্টারফেসসহ আমাদের অ্যাপ ব্যবহার করুন।',
                'Download the app for offline class downloads, live stream reminders, and lightning-fast learning on any screen.',
              )}
            />
          </div>

          <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {platforms.map((platform) => (
              <li
                key={platform.key}
                className="card card-hover flex flex-col items-start gap-3 p-3.5 sm:p-5 bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent border border-accent/20 shadow-sm">
                  <platform.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-bold text-sm text-primary dark:text-white leading-tight">{platform.label}</p>
                  <p className="text-[11px] text-primary/70 dark:text-white/70">{platform.desc}</p>
                </div>
                {platform.href ? (
                  <a href={platform.href} target="_blank" rel="noreferrer" className="w-full mt-2">
                    <Button variant="primary" size="sm" className="w-full text-xs font-bold">
                      {pick('ডাউনলোড করুন', 'Download')}
                    </Button>
                  </a>
                ) : (
                  <Button variant="outline" size="sm" className="w-full mt-2 text-xs font-semibold" disabled>
                    {pick('শীঘ্রই আসছে', 'Coming Soon')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
