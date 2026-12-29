import { GraduationCap, Mail } from 'lucide-react';
import { SITE } from '@/config/site';
import { useLanguage } from '@/hooks/useLanguage';
import type { Category } from '@/types/content';

export function Footer({ categories }: { categories: Category[] }) {
  const { pick } = useLanguage();
  const year = new Date().getFullYear();

  const quickLinks = [
    { href: '#upcoming', label: pick('আসন্ন কোর্স', 'Upcoming Courses') },
    { href: '#free-recorded', label: pick('ফ্রি কোর্স', 'Free Courses') },
    { href: '#workshops', label: pick('ওয়ার্কশপ', 'Workshops') },
    { href: '#why-us', label: pick('কেন আমরা', 'Why Choose Us') },
    { href: '#instructors', label: pick('মেন্টরবৃন্দ', 'Instructors') },
    { href: '#corporate', label: pick('কর্পোরেট ট্রেনিং', 'Corporate Training') },
    { href: '#download', label: pick('অ্যাপ ডাউনলোড', 'Download App') },
  ];

  return (
    <footer className="border-t border-primary/10 dark:border-white/10 bg-white dark:bg-canvas-dark transition-colors">
      <div className="container-page grid gap-8 sm:gap-10 py-10 sm:py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand Information */}
        <div className="flex flex-col gap-4">
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-primary dark:text-white">
              Learn<span className="text-accent">Academy</span>
            </span>
          </a>
          <p className="text-xs sm:text-sm leading-relaxed text-primary/70 dark:text-white/70">
            {pick(
              'বাংলাদেশের শিক্ষার্থীদের জন্য ইন্ডাস্ট্রি-রেডি অনলাইন শিক্ষা। বাংলা ও ইংরেজিতে, অভিজ্ঞ মেন্টরদের সাথে সরাসরি প্রজেক্ট-ভিত্তিক ক্লাস।',
              'Industry-ready online learning for learners across Bangladesh with live mentor guidance and verified credentials.',
            )}
          </p>
          <ul className="flex flex-wrap gap-2 pt-1">
            {SITE.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark px-3 py-1.5 text-xs font-semibold text-primary dark:text-white transition hover:border-accent hover:text-accent"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Link Columns (2-col side-by-side on mobile, seamless grid columns on sm+) */}
        <div className="grid grid-cols-2 gap-6 sm:contents">
          {/* Quick Links */}
          <FooterColumn title={pick('দ্রুত লিংক', 'Quick Links')} items={quickLinks} />

          {/* Categories */}
          <FooterColumn
            title={pick('কোর্স ক্যাটাগরি', 'Top Categories')}
            items={categories.map((category) => ({
              href: '#categories',
              label: pick(category.name_bn, category.name_en),
            }))}
          />
        </div>

        {/* Contact & Payment Logos */}
        <div className="flex flex-col gap-4 min-w-0">
          <h3 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-white">
            {pick('যোগাযোগ ও সাপোর্ট', 'Contact & Support')}
          </h3>
          <a
            href={`mailto:${SITE.supportEmail}`}
            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-primary/70 dark:text-white/70 transition hover:text-accent break-all min-w-0"
          >
            <Mail className="h-4 w-4 text-accent shrink-0" />
            <span className="truncate">{SITE.supportEmail}</span>
          </a>
          <div className="flex flex-col gap-2 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-white">
              {pick('সুরক্ষিত পেমেন্ট মেথড', 'Secured Payments')}
            </h4>
            <ul className="flex flex-wrap gap-1.5">
              {SITE.paymentMethods.map((method) => (
                <li
                  key={method}
                  className="rounded-lg border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark px-2.5 py-1 text-[11px] font-bold text-primary dark:text-white"
                >
                  {method}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-primary/10 dark:border-white/10">
        <p className="container-page py-6 text-center text-xs text-primary/60 dark:text-white/60">
          © {year} Learn Academy Bangladesh. {pick('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.')}
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: { href: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-white">{title}</h3>
      <ul className="flex flex-col gap-2.5 text-xs sm:text-sm font-medium text-primary/70 dark:text-white/70">
        {items.map((item) => (
          <li key={item.label}>
            <a href={item.href} className="transition hover:text-accent">
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
