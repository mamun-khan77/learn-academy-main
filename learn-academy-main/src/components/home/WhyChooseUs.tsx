import { Award, BookMarked, Briefcase, Compass, FolderKanban, GraduationCap, MessagesSquare, Users } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/hooks/useLanguage';

const FEATURES = [
  { icon: BookMarked, bn: 'ইন্ডাস্ট্রি-ভিত্তিক কারিকুলাম', en: 'Industry-focused curriculum', descBn: 'কর্মরত পেশাজীবীদের বাস্তব কাজের অভিজ্ঞতায় তৈরি সিলেবাস।', descEn: 'Syllabus designed with working industry professionals.' },
  { icon: Users, bn: 'লাইভ ইন্টারঅ্যাক্টিভ ক্লাস', en: 'Live interactive classes', descBn: 'সরাসরি প্রশ্ন করুন এবং তাৎক্ষণিক সমাধান পান।', descEn: 'Ask questions and get answers in real time from mentors.' },
  { icon: GraduationCap, bn: 'ডেডিকেটেড শিক্ষার্থী সাপোর্ট', en: 'Dedicated student support', descBn: 'প্রতিটি শিক্ষার্থীর অগ্রগতির জন্য আলাদা মনিটরিং টিম।', descEn: 'A dedicated support team keeping you consistent.' },
  { icon: Compass, bn: 'ক্যারিয়ার রোডম্যাপ', en: 'Career roadmaps', descBn: 'পরবর্তী চাকরির উপযোগী সুনির্দিষ্ট গাইডলাইন ও প্ল্যান।', descEn: 'Actionable roadmaps and guidance for career success.' },
  { icon: FolderKanban, bn: 'বাস্তব প্রজেক্ট পোর্টফোলিও', en: 'Real-world projects', descBn: 'ইন্টারভিউতে দেখানোর মতো পূর্ণাঙ্গ ও লাইভ প্রজেক্ট।', descEn: 'Build production-ready portfolios to impress recruiters.' },
  { icon: Award, bn: 'যাচাইযোগ্য সার্টিফিকেট', en: 'Verifiable certificate', descBn: 'প্রতিটি সফল কোর্সের জন্য আন্তর্জাতিক মানের ডিজিটাল সার্টিফিকেট।', descEn: 'Verifiable credentials for LinkedIn and your resume.' },
  { icon: Briefcase, bn: 'মক ইন্টারভিউ ও সিভি সাপোর্ট', en: 'Mock interviews & CV support', descBn: 'এইচআর ও সিনিয়র ইঞ্জিনিয়ারদের সাথে সরাসরি অনুশীলন।', descEn: 'Mock technical interviews and tailored resume reviews.' },
  { icon: MessagesSquare, bn: 'লার্নিং কমিউনিটি নেটওয়ার্ক', en: 'Vibrant alumni community', descBn: 'দেশ ও বিদেশের সহপাঠীদের সাথে টেক আলোচনা ও নেটওয়ার্কিং।', descEn: 'Collaborate and network with ambitious peers across tech.' },
];

export function WhyChooseUs() {
  const { pick } = useLanguage();

  return (
    <section id="why-us" className="scroll-mt-24 py-12 sm:py-20 lg:py-24 bg-white dark:bg-canvas-dark">
      <div className="container-page">
        <SectionHeading
          eyebrow={pick('কেন Learn Academy', 'Why Choose Us')}
          title={pick('শেখা থেকে চাকরি পর্যন্ত, আমরা আছি আপনার সাথে', 'From learning to hiring, we are with you at every step')}
          description={pick(
            'শুধু থিওরি নয়, আমরা ফোকাস করি ব্যবহারিক দক্ষতা এবং রিয়েল ওয়ার্ল্ড জব-রেডিনেসের ওপর।',
            'We focus on practical, job-ready skills with end-to-end guidance from leading tech mentors.',
          )}
          align="center"
        />

        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.en}
              className="card card-hover group flex flex-col gap-3.5 sm:gap-4 p-4 sm:p-6 bg-white dark:bg-surface-dark border border-primary/15 dark:border-white/15"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent border border-accent/20 transition-all duration-200 group-hover:scale-105 group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                <feature.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-base font-bold text-primary dark:text-white group-hover:text-accent transition-colors">
                  {pick(feature.bn, feature.en)}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-primary/70 dark:text-white/70">
                  {pick(feature.descBn, feature.descEn)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
