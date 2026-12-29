// ========================================================
// KhanAcademy Frontend - Editorial Art-Directed Hero Section
// Master EdTech Visual Identity & Academic Masthead (2026 Redesign)
// ========================================================

import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { formatTaka } from '@/lib/format';
import type { Course } from '@/types/content';

interface HeroProps {
  featured: Course[];
  onSelectCourse?: (course: Course) => void;
}

export function Hero({ featured, onSelectCourse }: HeroProps) {
  const { lang, pick } = useLanguage();

  // Active spotlight index for the curriculum stage console
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // Audience goal pathways for interactive goal switcher
  const [activeAudience, setActiveAudience] = useState(0);

  const audiences = [
    {
      id: 'students',
      labelBn: 'বিশ্ববিদ্যালয় শিক্ষার্থী',
      labelEn: 'University Students',
      descBn: 'একাডেমিক থিওরির পাশাপাশি ইন্ডাস্ট্রি-গ্রেড প্রজেক্ট ও রিয়েল গিটহাব পোর্টফোলিও তৈরি করুন।',
      descEn: 'Bridge academic theory with real production architectures and high-impact project portfolios.',
      highlightBn: 'ইন্টার্নশিপ রেডি কোর্সওয়ার্ক',
      highlightEn: 'Internship Ready Curriculum',
    },
    {
      id: 'switchers',
      labelBn: 'ক্যারিয়ার পরিবর্তনকারী',
      labelEn: 'Career Switchers',
      descBn: 'নন-সিএস ব্যাকগ্রাউন্ড থেকে ধাপে ধাপে স্ট্রাকচার্ড গাইডেন্স ও ১:১ মেন্টরিং সহ টেক সেক্টরে প্রবেশ করুন।',
      descEn: 'Structured zero-to-one transformation paths designed specifically for non-CS graduates.',
      highlightBn: '১:১ লাইভ মেন্টরশিপ',
      highlightEn: '1:1 Guided Mentorship',
    },
    {
      id: 'professionals',
      labelBn: 'কর্মজীবী প্রফেশনাল',
      labelEn: 'Working Professionals',
      descBn: 'অ্যাডভান্সড সিস্টেম আর্কিটেকচার, ক্লাউড কম্পিউটিং ও এআই স্পেশালাইজেশনের মাধ্যমে ক্যারিয়ার স্কেল করুন।',
      descEn: 'Upskill into Staff/Senior Engineering, Cloud Architecture, and Applied GenAI roles.',
      highlightBn: 'উইকএন্ড লাইভ সেশন',
      highlightEn: 'Weekend Live Cohorts',
    },
  ];

  const tracks = [
    { num: '01', bn: 'ফুল-স্ট্যাক সফটওয়্যার ডেভেলপমেন্ট', en: 'Full-Stack Software Engineering' },
    { num: '02', bn: 'অ্যাপ্লায়েড ডেটা সায়েন্স ও এআই', en: 'Applied Data Science & AI' },
    { num: '03', bn: 'ক্লাউড কম্পিউটিং ও ডেভঅপস', en: 'Cloud Architecture & DevOps' },
    { num: '04', bn: 'প্রোডাক্ট ডিজাইন ও ইউআই/ইউএক্স', en: 'Enterprise Product Design' },
    { num: '05', bn: 'সাইবার সিকিউরিটি ডিফেন্স', en: 'Cyber Security Operations' },
  ];

  const displayCourses = featured.length > 0 ? featured.slice(0, 5) : [];
  const currentCourse = displayCourses[spotlightIndex] || displayCourses[0];

  const handleNextSpotlight = () => {
    if (displayCourses.length <= 1) return;
    setSpotlightIndex((prev) => (prev + 1) % displayCourses.length);
  };

  const handlePrevSpotlight = () => {
    if (displayCourses.length <= 1) return;
    setSpotlightIndex((prev) => (prev - 1 + displayCourses.length) % displayCourses.length);
  };

  return (
    <section
      id="top"
      className="relative bg-white dark:bg-[#052625] border-b border-primary/10 dark:border-white/10 pt-8 pb-12 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24 transition-colors duration-300"
    >
      {/* Subtle Architectural Underlay (Deep Teal #073B3A & Emerald Green #10B981) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 h-[450px] w-[450px] sm:h-[600px] sm:w-[600px] max-w-full rounded-full bg-accent/[0.04] dark:bg-accent/[0.07] blur-[100px] sm:blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[380px] w-[380px] sm:h-[500px] sm:w-[500px] max-w-full rounded-full bg-primary/[0.03] dark:bg-primary/[0.2] blur-[100px] sm:blur-[120px]" />
        {/* Subtle Architectural Grid Lines */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #073B3A 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-[1536px] px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* ======================================================== */}
        {/* 2-COLUMN EDITORIAL HERO COMPOSITION */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* ---------------------------------------------------- */}
          {/* LEFT COLUMN: Editorial Masthead, Intent & Action     */}
          {/* ---------------------------------------------------- */}
          <div className="min-w-0 w-full lg:col-span-7 flex flex-col gap-5 sm:gap-6 text-left">
            {/* Institutional Seal & Cohort Status */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-white dark:bg-white dark:text-primary px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase shadow-sm">
                <GraduationCap className="h-3.5 w-3.5 text-accent shrink-0" />
                <span>ACADEMIC YEAR 2026</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 dark:border-white/15 bg-primary/[0.03] dark:bg-white/[0.05] px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold text-primary/80 dark:text-slate-200 max-w-full">
                <span className="h-2 w-2 rounded-full bg-accent animate-pulse shrink-0" />
                <span className="break-words">{pick('লাইভ ব্যাচ অ্যাডমিশন চলমান', 'Live Admissions Active')}</span>
              </span>
            </div>

            {/* Display Headline with Intentional Typographic Rhythm */}
            <h1 className="text-[1.75rem] xs:text-3xl sm:text-4xl md:text-5xl lg:text-[50px] xl:text-[56px] font-extrabold tracking-tight text-primary dark:text-white leading-[1.2] sm:leading-[1.12] break-words">
              {lang === 'bn' ? (
                <>
                  বিশ্বমানের সিলেবাসে <br className="hidden sm:inline" />
                  গড়ে তুলুন আপনার{' '}
                  <span className="relative inline-block text-accent">
                    টেক ক্যারিয়ার
                    <span className="absolute bottom-1 left-0 w-full h-[3px] bg-accent/40 rounded-full" />
                  </span>
                </>
              ) : (
                <>
                  Master In-Demand Skills. <br className="hidden sm:inline" />
                  Architect Your{' '}
                  <span className="relative inline-block text-accent">
                    Career in Tech
                    <span className="absolute bottom-1 left-0 w-full h-[3px] bg-accent/40 rounded-full" />
                  </span>
                </>
              )}
            </h1>

            {/* Editorial Lead Paragraph */}
            <p className="text-sm xs:text-base sm:text-lg text-primary/80 dark:text-slate-200 leading-relaxed max-w-2xl font-normal break-words">
              {pick(
                'সফটওয়্যার ইঞ্জিনিয়ারিং, ডেটা সায়েন্স ও এআই প্রযুক্তির ওপর প্রজেক্ট-ভিত্তিক লাইভ ট্রেনিং। শীর্ষস্থানীয় সিনিয়র ইঞ্জিনিয়ারদের সরাসরি মেন্টরশিপ ও ডেডিকেটেড প্লেসমেন্ট সাপোর্ট।',
                'Immersive, project-driven programs in software engineering, applied AI, and scalable systems. Mentored directly by senior practitioners with dedicated career advancement support.'
              )}
            </p>

            {/* Interactive Audience Goal Selector (Meaningful Personalization) */}
            <div className="w-full max-w-2xl rounded-2xl border border-primary/15 dark:border-white/15 bg-primary/[0.02] dark:bg-white/[0.03] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-primary/10 dark:border-white/10 pb-2.5">
                <span className="text-[11px] font-mono text-primary/60 dark:text-white/60 uppercase font-bold mr-1 shrink-0">
                  {pick('আপনার লক্ষ্য:', 'Goal:')}
                </span>
                {audiences.map((aud, idx) => (
                  <button
                    key={aud.id}
                    type="button"
                    onClick={() => setActiveAudience(idx)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all text-left leading-snug max-w-full ${
                      activeAudience === idx
                        ? 'bg-primary text-white dark:bg-accent dark:text-primary shadow-sm'
                        : 'text-primary/70 dark:text-white/70 hover:bg-primary/10 dark:hover:bg-white/10'
                    }`}
                  >
                    {pick(aud.labelBn, aud.labelEn)}
                  </button>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs pt-0.5">
                <p className="text-primary/80 dark:text-slate-200 font-medium leading-relaxed break-words min-w-0">
                  {pick(audiences[activeAudience].descBn, audiences[activeAudience].descEn)}
                </p>
                <span className="inline-flex items-center gap-1.5 w-fit max-w-full sm:shrink-0 rounded-md bg-accent/15 px-2.5 py-1 text-[11px] font-extrabold text-accent border border-accent/25">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span className="break-words">{pick(audiences[activeAudience].highlightBn, audiences[activeAudience].highlightEn)}</span>
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1 w-full sm:w-auto">
              <a href="#upcoming" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto h-12 px-6 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all group justify-center"
                >
                  <span>{pick('ক্যারিয়ার প্রোগ্রামসমূহ দেখুন', 'Explore Career Programs')}</span>
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </a>
              <a href="#workshops" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto h-12 px-5 rounded-xl font-bold text-sm border-primary/20 dark:border-white/20 hover:border-accent hover:text-accent dark:hover:text-accent justify-center"
                >
                  <PlayCircle className="h-4 w-4 mr-2 text-accent" />
                  <span>{pick('ফ্রি ওরিয়েন্টেশন ক্লাস', 'Free Orientation Class')}</span>
                </Button>
              </a>
            </div>

            {/* Institutional Social Proof & Trust Cluster */}
            <div className="pt-3 border-t border-primary/10 dark:border-white/10 flex flex-wrap items-center gap-5 sm:gap-8">
              {/* Student Avatars + Review Count */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white dark:border-[#052625] bg-primary text-white text-xs font-bold shadow-xs">
                    TA
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white dark:border-[#052625] bg-accent text-primary text-xs font-extrabold shadow-xs">
                    NK
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white dark:border-[#052625] bg-primary text-white text-xs font-bold shadow-xs">
                    SH
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white dark:border-[#052625] bg-accent/25 text-accent text-xs font-extrabold shadow-xs">
                    +15k
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1 font-extrabold text-primary dark:text-white text-xs">
                    <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                    <span>4.9 / 5.0</span>
                    <span className="font-normal text-primary/60 dark:text-white/60">
                      ({pick('৩,৪২০+ রিভিউ', '3,420+ reviews')})
                    </span>
                  </div>
                  <p className="text-[11px] text-primary/70 dark:text-slate-300 font-semibold">
                    {pick('১৫,০০০+ সক্রিয় শিক্ষার্থী যুক্ত', '15,000+ enrolled students')}
                  </p>
                </div>
              </div>

              {/* Verified Career Guarantee Badge */}
              <div className="flex items-center gap-2 text-xs font-semibold text-primary/80 dark:text-slate-200">
                <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
                <span>{pick('সার্টিফাইড মেন্টরশিপ ও প্লেসমেন্ট', 'Industry Certified Placement')}</span>
              </div>
            </div>
          </div>

          {/* ---------------------------------------------------- */}
          {/* RIGHT COLUMN: The Learn Academy Learning Deck */}
          {/* ---------------------------------------------------- */}
          <div className="min-w-0 w-full lg:col-span-5 flex flex-col gap-4">
            {/* Main Learning Showcase Stage Frame */}
            <div className="relative rounded-3xl overflow-hidden border border-primary/20 dark:border-white/20 bg-primary/5 dark:bg-[#042423] shadow-lift dark:shadow-lift-dark">
              {/* Showcase Image */}
              <div className="relative h-[240px] xs:h-[270px] sm:h-[340px] lg:h-[360px] w-full overflow-hidden">
                <img
                  src="/images/hero-showcase.jpg"
                  alt={pick('লার্ন একাডেমি ডিজিটাল এডুকেশন প্ল্যাটফর্ম', 'Learn Academy Digital Learning Platform')}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />

                {/* Subtle Gradient Scrim at bottom of image */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent dark:from-[#052625] dark:via-[#052625]/30 pointer-events-none" />

                {/* Top Live Cohort Ribbon & Quality Specs */}
                <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                  <div className="flex items-center gap-2 rounded-xl bg-primary/95 text-white border border-white/20 px-2.5 sm:px-3 py-1.5 shadow-md backdrop-blur-md pointer-events-auto max-w-full">
                    <span className="h-2 w-2 rounded-full bg-accent animate-ping shrink-0" />
                    <span className="text-[10px] sm:text-[11px] font-bold font-mono tracking-tight break-words">
                      {pick('ডিসেম্বর ২০২৬ ব্যাচ ভর্তি চলছে', 'Dec 2026 Cohort Enrolling')}
                    </span>
                  </div>

                  <div className="rounded-xl bg-white/90 dark:bg-surface-dark/90 border border-primary/15 dark:border-white/15 px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold text-accent backdrop-blur-sm shadow-sm pointer-events-auto">
                    {pick('১০০% লাইভ ক্লাস', '100% Live Mentored')}
                  </div>
                </div>
              </div>

              {/* Integrated Spotlight Console Card (Real Course Preview) */}
              {currentCourse && (
                <div className="p-4 sm:p-5 bg-white dark:bg-[#073B3A] border-t border-primary/15 dark:border-white/15 space-y-3">
                  {/* Console Header & Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-md bg-accent/15 px-2 py-0.5 text-[10px] font-bold font-mono text-accent uppercase tracking-wider">
                        <BookOpen className="h-3 w-3 shrink-0" />
                        {pick('স্পটলাইট প্রোগ্রাম', 'Featured Program')}
                      </span>
                      <span className="text-[10px] font-bold font-mono text-primary/60 dark:text-white/60 shrink-0">
                        {String(spotlightIndex + 1).padStart(2, '0')} / {String(displayCourses.length).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Next / Prev Spotlight Controls */}
                    {displayCourses.length > 1 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={handlePrevSpotlight}
                          aria-label="Previous featured course"
                          className="h-7 w-7 flex items-center justify-center rounded-lg border border-primary/15 dark:border-white/15 hover:border-accent hover:text-accent dark:hover:text-accent text-primary dark:text-white transition"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextSpotlight}
                          aria-label="Next featured course"
                          className="h-7 w-7 flex items-center justify-center rounded-lg border border-primary/15 dark:border-white/15 hover:border-accent hover:text-accent dark:hover:text-accent text-primary dark:text-white transition"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Course Details Info */}
                  <div className="min-w-0">
                    <h2 className="text-sm xs:text-base font-extrabold text-primary dark:text-white line-clamp-2 break-words">
                      {pick(currentCourse.title_bn, currentCourse.title_en)}
                    </h2>
                    <p className="text-xs text-primary/70 dark:text-slate-300 line-clamp-2 mt-0.5 break-words">
                      {currentCourse.subtitle_bn || currentCourse.subtitle_en || pick('আন্তর্জাতিক ক্যারিয়ারমুখী সিলেবাস', 'Industry-led career curriculum')}
                    </p>
                  </div>

                  {/* Program Meta Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold pt-1">
                    <span className="rounded-lg bg-primary/[0.05] dark:bg-white/[0.08] px-2.5 py-1 text-primary dark:text-white border border-primary/10 dark:border-white/10">
                      Batch #{currentCourse.batch_number || 4}
                    </span>
                    <span className="rounded-lg bg-primary/[0.05] dark:bg-white/[0.08] px-2.5 py-1 text-accent border border-primary/10 dark:border-white/10 font-bold">
                      {currentCourse.seats_available ? `${currentCourse.seats_available} ${pick('টি আসন বাকি', 'seats left')}` : pick('সীমিত আসন', 'Limited Seats')}
                    </span>
                    <span className="flex items-center gap-1 text-primary dark:text-white font-bold ml-auto">
                      <Star className="h-3 w-3 fill-accent text-accent" />
                      {currentCourse.rating.toFixed(1)}
                    </span>
                  </div>

                  {/* Pricing & Jump CTA */}
                  <div className="pt-2 border-t border-line dark:border-line-dark flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] text-primary/60 dark:text-white/60 block font-semibold">
                        {pick('কোর্স ফি:', 'Tuition Fee:')}
                      </span>
                      <span className="text-base font-extrabold text-accent">
                        {currentCourse.is_free
                          ? pick('সম্পূর্ণ ফ্রি', 'Free Access')
                          : formatTaka(currentCourse.discount_price ?? currentCourse.price, lang)}
                      </span>
                    </div>

                    <a
                      href="#upcoming"
                      onClick={() => onSelectCourse?.(currentCourse)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-white hover:bg-primary/90 dark:bg-accent dark:text-primary dark:hover:bg-accent/90 px-3 xs:px-3.5 py-2 text-[11px] xs:text-xs font-bold transition shadow-sm group shrink-0"
                    >
                      <span>{pick('সিলেবাস ও এনরোল', 'View Curriculum')}</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* 3 Editorial Value Proof Cards Beneath Console */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 text-center">
              <div className="min-w-0 rounded-xl sm:rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-[#073B3A]/40 p-2 sm:p-2.5 shadow-sm">
                <span className="text-xs xs:text-sm sm:text-base font-extrabold text-primary dark:text-white block">
                  ৯৪%
                </span>
                <span className="text-[10px] text-primary/70 dark:text-slate-300 font-semibold block leading-tight mt-0.5 break-words">
                  {pick('ক্যারিয়ার প্লেসমেন্ট', 'Placement Rate')}
                </span>
              </div>
              <div className="min-w-0 rounded-xl sm:rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-[#073B3A]/40 p-2 sm:p-2.5 shadow-sm">
                <span className="text-xs xs:text-sm sm:text-base font-extrabold text-accent block">
                  ১:১
                </span>
                <span className="text-[10px] text-primary/70 dark:text-slate-300 font-semibold block leading-tight mt-0.5 break-words">
                  {pick('কোডিং ল্যাব সাপোর্ট', 'Live Lab Mentors')}
                </span>
              </div>
              <div className="min-w-0 rounded-xl sm:rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-[#073B3A]/40 p-2 sm:p-2.5 shadow-sm">
                <span className="text-xs xs:text-sm sm:text-base font-extrabold text-primary dark:text-white block">
                  ২৪/৭
                </span>
                <span className="text-[10px] text-primary/70 dark:text-slate-300 font-semibold block leading-tight mt-0.5 break-words">
                  {pick('লাইফটাইম এক্সেস', 'Lifetime Portal')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* BOTTOM SECTION: Specialization Knowledge Rails           */}
        {/* ======================================================== */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-primary/10 dark:border-white/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-primary dark:text-accent uppercase tracking-wider shrink-0">
              <Compass className="h-4 w-4 text-accent shrink-0" />
              <span>{pick('প্রধান লার্নিং ট্র্যাকসমূহ:', 'Core Learning Tracks:')}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {tracks.map((track) => (
                <a
                  key={track.num}
                  href="#categories"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-primary/10 dark:border-white/10 bg-primary/[0.02] dark:bg-white/[0.04] px-2.5 sm:px-3 py-1.5 font-semibold text-primary dark:text-slate-200 hover:border-accent hover:text-accent dark:hover:text-accent transition-all max-w-full"
                >
                  <span className="font-mono text-[10px] text-accent font-extrabold shrink-0">[{track.num}]</span>
                  <span className="break-words">{pick(track.bn, track.en)}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
