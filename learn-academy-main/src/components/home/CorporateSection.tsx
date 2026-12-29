import { BarChart3, Building2, Settings2, Users } from 'lucide-react';
import { LeadForm } from '@/components/leads/LeadForm';
import { useLanguage } from '@/hooks/useLanguage';

const BENEFITS = [
  {
    icon: Users,
    bn: 'টিমের দক্ষতা উন্নয়ন',
    en: 'Upskill your engineering and design team',
    descBn: 'কর্মীদের জন্য ব্যবহারিক, ইন্ডাস্ট্রি-রেডি টেক ও সফট-স্কিল প্রশিক্ষণ।',
    descEn: 'Practical, industry-based training for your engineers and staff.',
  },
  {
    icon: Settings2,
    bn: 'কাস্টম প্রশিক্ষণ সমাধান',
    en: 'Custom tailored training solutions',
    descBn: 'আপনার ব্যবসায়িক প্রয়োজন অনুযায়ী সিলেবাস, শিডিউল ও মূল্যায়ন।',
    descEn: 'Custom syllabus and flexible schedules shaped around your needs.',
  },
  {
    icon: BarChart3,
    bn: 'লার্নিং অ্যানালিটিক্স ও ট্র্যাকিং',
    en: 'Enterprise analytics and performance tracking',
    descBn: 'প্রতিটি কর্মীর অগ্রগতি ও ফলাফল নিয়ে স্বচ্ছ ডেটা ড্যাশবোর্ড রিপোর্ট।',
    descEn: 'Transparent reporting dashboards on employee progress and ROI.',
  },
];

export function CorporateSection() {
  const { pick } = useLanguage();

  return (
    <section id="corporate" className="scroll-mt-24 py-12 sm:py-20 lg:py-24 bg-white dark:bg-canvas-dark">
      <div className="container-page grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-2 lg:gap-16 items-start">
        <div className="min-w-0 flex flex-col gap-6 sm:gap-8">
          <div>
            <span className="inline-block mb-2.5 rounded-full bg-accent/10 border border-accent/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
              {pick('কর্পোরেট ট্রেনিং প্রোগ্রাম', 'Corporate Learning')}
            </span>
            <h2 className="text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary dark:text-white tracking-tight leading-tight">
              {pick('আপনার টিমকে তৈরি করুন ভবিষ্যতের প্রযুক্তির জন্য', 'Prepare your workforce for the future of tech')}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-primary/75 dark:text-white/75">
              {pick(
                'আপনার প্রতিষ্ঠানের ব্যবসার চাহিদা অনুযায়ী কাস্টমাইজড ট্রেনিং নিন। অভিজ্ঞ মেন্টরদের সাথে আমরা আপনার টিমের রূপরেখা তৈরি করে দেব।',
                'Accelerate your organizational capability with custom tech training programs led by industry practitioners.',
              )}
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {BENEFITS.map((benefit) => (
              <li key={benefit.en} className="card card-hover flex gap-3.5 sm:gap-4 p-3.5 sm:p-5 bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent border border-accent/20">
                  <benefit.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-primary dark:text-white">{pick(benefit.bn, benefit.en)}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-primary/70 dark:text-white/70">
                    {pick(benefit.descBn, benefit.descEn)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Lead Inquiry Card */}
        <div className="min-w-0 card p-4 sm:p-8 shadow-lift dark:shadow-lift-dark bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15">
          <div className="mb-5 sm:mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-primary dark:text-white leading-snug">
                {pick('কর্পোরেট প্রস্তাবের জন্য অনুরোধ করুন', 'Request a Corporate Proposal')}
              </h3>
              <p className="text-xs text-primary/70 dark:text-white/70">
                {pick('আমাদের এক্সিকিউটিভ আপনার সাথে দ্রুত যোগাযোগ করবেন', 'Our enterprise consultant will contact you within 24h')}
              </p>
            </div>
          </div>
          <LeadForm
            kind="corporate_proposal"
            withCompany
            submitLabel={pick('প্রস্তাব অনুরোধ করুন', 'Request a Proposal')}
            successMessage={pick('আপনার কর্পোরেট অনুরোধ সফলভাবে গ্রহণ করা হয়েছে!', 'Thank you! Your enterprise inquiry has been received.')}
          />
        </div>
      </div>
    </section>
  );
}
