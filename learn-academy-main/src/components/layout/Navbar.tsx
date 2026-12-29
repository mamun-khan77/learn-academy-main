import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  Download,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useTheme } from '@/hooks/useTheme';
import { formatTaka } from '@/lib/format';
import type { Category, Course } from '@/types/content';

interface NavbarProps {
  courses: Course[];
  categories: Category[];
  onSelectCourse: (course: Course) => void;
  onOpenAuth?: (mode: 'login' | 'register') => void;
  onOpenDashboard?: () => void;
}

export function Navbar({
  courses,
  categories,
  onSelectCourse,
  onOpenAuth,
  onOpenDashboard,
}: NavbarProps) {
  const { lang, setLang, pick } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!menuOpen && searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setQuery('');
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setCategoryOpen(false);
        setMoreOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return courses
      .filter((course) =>
        [course.title_en, course.title_bn, course.subtitle_en, course.subtitle_bn]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(needle),
      )
      .slice(0, 6);
  }, [courses, query]);

  const pickSuggestion = (course: Course) => {
    setQuery('');
    setMenuOpen(false);
    onSelectCourse(course);
  };

  const handleMobileNavClick = (href: string) => {
    setMenuOpen(false);
    setQuery('');
    const targetId = href.replace('#', '');
    window.setTimeout(() => {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.location.hash = href;
      }
    }, 60);
  };

  const navLinks = [
    { href: '#upcoming', label: pick('আসন্ন কোর্স', 'Upcoming Courses'), icon: GraduationCap },
    { href: '#free-recorded', label: pick('ফ্রি ও রেকর্ডেড', 'Free & Recorded'), icon: Video },
    { href: '#workshops', label: pick('ওয়ার্কশপ', 'Workshops'), icon: BookOpen },
    { href: '#why-us', label: pick('কেন আমরা', 'Why Choose Us'), icon: Award },
    { href: '#instructors', label: pick('মেন্টরবৃন্দ', 'Instructors'), icon: Users },
    { href: '#corporate', label: pick('কর্পোরেট ট্রেনিং', 'Corporate Training'), icon: Building2 },
    { href: '#download', label: pick('মোবাইল অ্যাপ', 'Mobile App'), icon: Download },
  ];

  return (
    <>
    <header
      className={`sticky top-0 z-50 transition-all duration-300 relative ${
        scrolled
          ? 'border-b border-primary/15 dark:border-accent/20 bg-gradient-to-r from-white via-[#F7FAF9] to-white dark:from-[#062E2D] dark:via-[#073B3A] dark:to-[#052625] shadow-[0_4px_24px_-4px_rgba(7,59,58,0.1)] dark:shadow-[0_4px_28px_-4px_rgba(0,0,0,0.6)] backdrop-blur-md'
          : 'border-b border-primary/10 dark:border-white/10 bg-gradient-to-r from-white/98 via-[#F7FAF9]/98 to-white/98 dark:from-[#062E2D]/95 dark:via-[#073B3A]/95 dark:to-[#052625]/95 backdrop-blur-sm'
      }`}
    >
      {/* Subtle Ambient Brand Glow Layer (Deep Teal #073B3A & Emerald Green #10B981) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-12 left-1/4 h-24 w-80 rounded-full bg-accent/10 dark:bg-accent/15 blur-3xl" />
        <div className="absolute -top-12 right-1/4 h-24 w-96 rounded-full bg-primary/5 dark:bg-accent/10 blur-3xl" />
      </div>

      {/* Elegant Hairline Bottom Shimmer */}
      <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/35 dark:via-accent/60 to-transparent pointer-events-none" />

      {/* Main Single-Line Navbar Container */}
      <div className="mx-auto w-full max-w-[1536px] px-3 sm:px-5 lg:px-6 2xl:px-8">
        <div className="flex h-16 sm:h-[4.5rem] items-center justify-between gap-2 md:gap-2.5 2xl:gap-4 flex-nowrap">
          {/* ======================================================== */}
          {/* LEFT SECTION: Logo & Category Dropdown */}
          {/* ======================================================== */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            {/* Brand Logo */}
            <a
              href="#top"
              className="flex shrink-0 items-center gap-2 group transition-transform duration-200"
              aria-label="Learn Academy Bangladesh"
            >
              <span className="flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.35)] transition-all duration-200">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="flex flex-col">
                <span className="text-base xs:text-lg font-extrabold tracking-tight text-primary dark:text-white leading-none">
                  Learn<span className="text-accent">Academy</span>
                </span>
                <span className="hidden min-[360px]:inline-block text-[10px] font-semibold text-accent tracking-wider uppercase mt-0.5">
                  {pick('বাংলাদেশ শিখবে', 'Future of Learning')}
                </span>
              </div>
            </a>

            {/* Desktop Categories Dropdown (xl+ to keep 1024px single-line spacious in both Bengali & English) */}
            <div
              className="relative hidden xl:block shrink-0"
              onMouseEnter={() => setCategoryOpen(true)}
              onMouseLeave={() => setCategoryOpen(false)}
            >
              <button
                type="button"
                aria-expanded={categoryOpen}
                onClick={() => setCategoryOpen((open) => !open)}
                className="flex items-center gap-1.5 rounded-xl border border-primary/15 dark:border-white/15 bg-white/70 dark:bg-surface-dark/70 px-2.5 xl:px-3 py-2 text-xs font-bold text-primary dark:text-white transition hover:border-accent hover:text-accent dark:hover:text-accent hover:bg-white dark:hover:bg-surface-dark shadow-xs"
              >
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                <span>{pick('ক্যাটাগরি', 'Categories')}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${categoryOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {categoryOpen && (
                <div className="animate-dialog-in absolute left-0 top-full z-40 w-80 xl:w-96 pt-2">
                  <div className="rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-3 shadow-lift dark:shadow-lift-dark">
                    <div className="mb-2 px-2 pb-1.5 border-b border-line dark:border-line-dark flex items-center justify-between text-[11px] font-bold text-ink-muted dark:text-slate-400">
                      <span>{pick('সকল লার্নিং ট্র্যাক', 'All Learning Tracks')}</span>
                      <span className="text-accent">{categories.length} {pick('টি বিষয়', 'topics')}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto">
                      {categories.map((category) => (
                        <a
                          key={category.id}
                          href="#categories"
                          onClick={() => setCategoryOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                          <span className="truncate">{pick(category.name_bn, category.name_en)}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ======================================================== */}
          {/* CENTER SECTION: Expanded Desktop Search Bar (Full Visibility) */}
          {/* ======================================================== */}
          <div
            ref={searchRef}
            className="relative hidden md:block flex-1 min-w-[120px] xl:min-w-[140px] 2xl:min-w-[220px] max-w-xs lg:max-w-sm xl:max-w-md 2xl:max-w-xl mx-1 2xl:mx-2"
          >
            <div className="relative flex items-center w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/50 dark:text-white/50" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={pick('কোর্স, দক্ষতা বা বিষয় অনুসন্ধান করুন...', 'Search courses, skills, or subjects...')}
                aria-label={pick('কোর্স খুঁজুন', 'Search courses')}
                className="h-10 w-full rounded-full border border-primary/20 dark:border-white/20 bg-white/90 dark:bg-[#042423]/90 pl-10 pr-9 text-xs text-primary dark:text-white placeholder:text-primary/45 dark:placeholder:text-white/45 transition-all duration-200 focus:border-accent focus:bg-white dark:focus:bg-[#073B3A] focus:outline-none focus:ring-2 focus:ring-accent/25 focus:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-primary/40 dark:text-white/40 hover:text-primary dark:hover:text-white transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Enhanced Live Search Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <div className="animate-dialog-in absolute left-0 right-0 top-12 overflow-hidden rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark shadow-lift dark:shadow-lift-dark z-40 min-w-[340px] xl:min-w-[420px]">
                <div className="px-3.5 py-2 border-b border-line dark:border-line-dark flex items-center justify-between text-[11px] font-bold text-ink-muted dark:text-slate-400 bg-primary/5 dark:bg-white/5">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-accent" />
                    <span>{pick('পরামর্শকৃত কোর্সসমূহ', 'Suggested Courses')}</span>
                  </span>
                  <span className="text-[10px] text-accent font-extrabold">
                    {suggestions.length} {pick('টি ফলাফল', 'results')}
                  </span>
                </div>
                <ul className="divide-y divide-line/60 dark:divide-line-dark/60 max-h-72 overflow-y-auto">
                  {suggestions.map((course) => (
                    <li key={course.id}>
                      <button
                        type="button"
                        onClick={() => pickSuggestion(course)}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition hover:bg-primary/5 dark:hover:bg-white/10 group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {course.thumbnail_url ? (
                            <img
                              src={course.thumbnail_url}
                              alt=""
                              className="h-8 w-11 shrink-0 rounded-lg object-cover border border-primary/10 dark:border-white/10"
                            />
                          ) : (
                            <div className="h-8 w-11 shrink-0 rounded-lg bg-primary/10 dark:bg-white/10 flex items-center justify-center text-accent">
                              <BookOpen className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-primary dark:text-white group-hover:text-accent transition-colors">
                              {pick(course.title_bn, course.title_en)}
                            </p>
                            <p className="text-[10px] text-primary/60 dark:text-white/60 truncate">
                              {course.subtitle_en || course.subtitle_bn || pick('সার্টিফাইড অনলাইন কোর্স', 'Certified Course')}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-accent">
                          {course.is_free ? pick('ফ্রি', 'Free') : formatTaka(course.discount_price ?? course.price, lang)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* RIGHT SECTION: Nav Links, Controls & Authentication */}
          {/* ======================================================== */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Navigation Links (Priority Adaptive: 1-Line Guarantee) */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0" aria-label="Main Navigation">
              {/* Core Links visible on both lg and xl */}
              <a
                href="#upcoming"
                className="rounded-lg px-2 xl:px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
              >
                {pick('আসন্ন কোর্স', 'Upcoming')}
              </a>
              <a
                href="#free-recorded"
                className="rounded-lg px-2 xl:px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
              >
                {pick('ফ্রি কোর্স', 'Free')}
              </a>
              <a
                href="#workshops"
                className="rounded-lg px-2 xl:px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
              >
                {pick('ওয়ার্কশপ', 'Workshops')}
              </a>

              {/* Extended Links visible directly on xl+, grouped on lg */}
              <a
                href="#why-us"
                className="hidden xl:inline-block rounded-lg px-2 xl:px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
              >
                {pick('কেন আমরা', 'Why Us')}
              </a>
              <a
                href="#instructors"
                className="hidden xl:inline-block rounded-lg px-2 xl:px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
              >
                {pick('মেন্টরবৃন্দ', 'Mentors')}
              </a>
              <a
                href="#download"
                className="hidden xl:inline-block rounded-lg px-2 xl:px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
              >
                {pick('অ্যাপ', 'App')}
              </a>

              {/* Compact "More" dropdown for screens between 1024px and 1279px */}
              <div
                ref={moreMenuRef}
                className="relative xl:hidden"
                onMouseEnter={() => setMoreOpen(true)}
                onMouseLeave={() => setMoreOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((o) => !o)}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                >
                  <span>{pick('আরো', 'More')}</span>
                  <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} />
                </button>
                {moreOpen && (
                  <div className="animate-dialog-in absolute right-0 top-full pt-1.5 z-40 w-44">
                    <div className="rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-1.5 shadow-lift dark:shadow-lift-dark space-y-0.5">
                      <a
                        href="#categories"
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                      >
                        {pick('ক্যাটাগরি সমূহ', 'All Categories')}
                      </a>
                      <a
                        href="#why-us"
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                      >
                        {pick('কেন আমরা', 'Why Choose Us')}
                      </a>
                      <a
                        href="#instructors"
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                      >
                        {pick('মেন্টরবৃন্দ', 'Instructors')}
                      </a>
                      <a
                        href="#download"
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                      >
                        {pick('অ্যাপ ডাউনলোড', 'Download App')}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-8 w-8 xs:h-9 xs:w-9 items-center justify-center rounded-lg xs:rounded-xl border border-primary/15 dark:border-white/15 bg-white/80 dark:bg-surface-dark text-primary dark:text-white hover:border-accent hover:text-accent dark:hover:text-accent transition shadow-xs"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 xs:h-4 xs:w-4 text-accent" /> : <Moon className="h-3.5 w-3.5 xs:h-4 xs:w-4 text-primary" />}
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              aria-label={pick('Switch to English', 'বাংলায় দেখুন')}
              className="flex h-8 xs:h-9 items-center gap-1 rounded-lg xs:rounded-xl border border-primary/15 dark:border-white/15 bg-white/80 dark:bg-surface-dark px-1.5 xs:px-2.5 text-[11px] xs:text-xs font-bold text-primary dark:text-white transition hover:border-accent hover:text-accent dark:hover:text-accent shadow-xs"
            >
              <Globe className="h-3 w-3 xs:h-3.5 xs:w-3.5 text-accent" />
              <span>{lang === 'bn' ? 'EN' : 'বাং'}</span>
            </button>

            {/* Authentication Actions */}
            {!isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenAuth?.('login')}
                  className="h-9 px-2.5 xl:px-3 text-xs font-bold gap-1.5 shadow-sm"
                >
                  <LogIn className="h-3.5 w-3.5 text-accent" />
                  <span>{pick('লগইন', 'Login')}</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenAuth?.('register')}
                  className="h-9 px-2.5 xl:px-3.5 text-xs font-bold gap-1.5 shadow-sm"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{pick('রেজিস্ট্রেশন', 'Register')}</span>
                </Button>
              </div>
            ) : (
              /* Authenticated User Menu Dropdown */
              <div ref={userMenuRef} className="relative hidden sm:block shrink-0">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl border border-primary/15 dark:border-white/15 bg-white/90 dark:bg-surface-dark py-1 pl-1.5 pr-2.5 text-xs font-semibold text-primary dark:text-white transition hover:border-accent hover:shadow-sm"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white font-bold text-xs shadow-xs">
                    {user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN' ? (
                      <ShieldCheck className="h-4 w-4 text-accent" />
                    ) : (
                      user?.fullName?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                  <div className="text-left hidden md:block max-w-[110px]">
                    <p className="font-bold text-xs truncate leading-tight text-primary dark:text-white">
                      {user?.fullName}
                    </p>
                    <p className="text-[10px] text-accent font-semibold leading-none">
                      {user?.role === 'SUPER_ADMIN'
                        ? pick('সুপার অ্যাডমিন', 'Super Admin')
                        : user?.role === 'ADMIN'
                        ? pick('অ্যাডমিন', 'Admin')
                        : pick('শিক্ষার্থী', 'Student')}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-primary/60 dark:text-white/60" />
                </button>

                {userDropdownOpen && (
                  <div className="animate-dialog-in absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark shadow-lift dark:shadow-lift-dark z-50">
                    <div className="border-b border-primary/15 dark:border-white/15 p-3 bg-primary/5 dark:bg-white/5">
                      <p className="font-bold text-xs text-primary dark:text-white truncate">{user?.fullName}</p>
                      <p className="text-[11px] text-primary/70 dark:text-white/70 truncate">{user?.email}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenDashboard?.();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent"
                      >
                        <LayoutDashboard className="h-4 w-4 text-accent" />
                        {user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
                          ? pick('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')
                          : pick('আমার ড্যাশবোর্ড', 'My Dashboard')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-danger-600 dark:text-danger-400 transition hover:bg-danger-50 dark:hover:bg-danger-950/40"
                      >
                        <LogOut className="h-4 w-4" />
                        {pick('লগআউট', 'Logout')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Hamburger Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? pick('মেনু বন্ধ করুন', 'Close menu') : pick('মেনু খুলুন', 'Open menu')}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/15 dark:border-white/15 bg-white/90 dark:bg-surface-dark text-primary dark:text-white transition hover:border-accent hover:text-accent dark:hover:text-accent lg:hidden shadow-sm"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>

    {/* ======================================================== */}
    {/* MOBILE & TABLET SLIDE-OVER DRAWER MENU */}
    {/* ======================================================== */}
    {menuOpen && (
      <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" id="mobile-navigation-drawer" aria-label={pick('মোবাইল নেভিগেশন মেনু', 'Mobile Navigation Menu')}>
        {/* Backdrop Overlay */}
        <div
          className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        {/* Slide-Over Drawer Panel */}
        <div className="fixed inset-y-0 right-0 z-[70] flex w-full xs:w-[360px] sm:w-[400px] max-w-full flex-col justify-between bg-white dark:bg-[#073B3A] shadow-2xl border-l border-primary/10 dark:border-white/10 animate-slide-left">
          {/* Drawer Header */}
          <div className="flex items-center justify-between gap-3 border-b border-primary/10 dark:border-white/10 px-4 py-3.5 shrink-0">
            <a
              href="#top"
              onClick={() => handleMobileNavClick('#top')}
              className="flex items-center gap-2.5 min-w-0"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-base font-extrabold tracking-tight text-primary dark:text-white leading-none truncate">
                  Learn<span className="text-accent">Academy</span>
                </span>
                <span className="text-[10px] font-semibold text-accent tracking-wider uppercase mt-0.5 truncate">
                  {pick('বাংলাদেশ শিখবে', 'Future of Learning')}
                </span>
              </div>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={pick('মেনু বন্ধ করুন', 'Close menu')}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 dark:border-white/15 bg-primary/5 dark:bg-white/10 text-primary dark:text-white transition hover:border-accent hover:bg-accent/15 hover:text-accent"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Scrollable Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
            {/* Mobile Auth Profile Banner if logged in */}
            {isAuthenticated && user && (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-primary/5 dark:bg-white/10 p-3.5 border border-primary/15 dark:border-white/15">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white font-bold text-sm shadow-sm">
                    {user.role === 'SUPER_ADMIN' || user.role === 'ADMIN' ? (
                      <ShieldCheck className="h-5 w-5 text-accent" />
                    ) : (
                      user.fullName?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-primary dark:text-white truncate">{user.fullName}</p>
                    <p className="text-[11px] text-primary/70 dark:text-white/70 truncate">{user.email}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-bold text-accent border border-accent/25">
                  {user.role === 'SUPER_ADMIN'
                    ? pick('সুপার অ্যাডমিন', 'Super Admin')
                    : user.role === 'ADMIN'
                    ? pick('অ্যাডমিন', 'Admin')
                    : pick('শিক্ষার্থী', 'Student')}
                </span>
              </div>
            )}

            {/* Mobile Search Input + Suggestions */}
            <div className="relative">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/50 dark:text-white/50" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={pick('কোর্স, দক্ষতা বা বিষয় খুঁজুন...', 'Search courses, skills, topics...')}
                  aria-label={pick('কোর্স খুঁজুন', 'Search courses')}
                  className="h-11 w-full rounded-xl border border-primary/20 dark:border-white/20 bg-primary/[0.03] dark:bg-[#052F2E] pl-10 pr-10 text-sm text-primary dark:text-white placeholder:text-primary/45 dark:placeholder:text-white/45 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={pick('অনুসন্ধান মুছুন', 'Clear search')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-primary/50 dark:text-white/50 hover:text-primary dark:hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {suggestions.length > 0 && (
                <ul className="mt-2 overflow-hidden rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-[#052F2E] shadow-card divide-y divide-line dark:divide-line-dark">
                  {suggestions.map((course) => (
                    <li key={course.id}>
                      <button
                        type="button"
                        onClick={() => pickSuggestion(course)}
                        className="w-full flex items-center justify-between gap-2 px-3.5 py-3 text-left text-xs font-semibold text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 active:bg-primary/10 transition"
                      >
                        <span className="truncate">{pick(course.title_bn, course.title_en)}</span>
                        <span className="text-xs font-extrabold text-accent shrink-0">
                          {course.is_free ? pick('ফ্রি', 'Free') : formatTaka(course.discount_price ?? course.price, lang)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Mobile Primary Navigation Links (48px Touch Targets) */}
            <nav aria-label={pick('প্রধান লিংকসমূহ', 'Primary Navigation')} className="space-y-1">
              <p className="px-1 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                {pick('নেভিগেশন', 'Explore')}
              </p>
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault();
                      handleMobileNavClick(link.href);
                    }}
                    className="flex min-h-[48px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent active:bg-primary/10"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/5 dark:bg-white/10 text-accent">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="truncate">{link.label}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-primary/35 dark:text-white/35" />
                  </a>
                );
              })}
            </nav>

            {/* Mobile Categories Quick Access */}
            {categories.length > 0 && (
              <div className="pt-2 border-t border-primary/10 dark:border-white/10">
                <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-accent">
                  {pick('জনপ্রিয় ক্যাটাগরি', 'Popular Categories')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.slice(0, 8).map((category) => (
                    <a
                      key={category.id}
                      href="#categories"
                      onClick={(event) => {
                        event.preventDefault();
                        handleMobileNavClick('#categories');
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-primary/15 dark:border-white/15 bg-primary/[0.03] dark:bg-white/5 px-3 py-1.5 text-xs font-semibold text-primary dark:text-white hover:border-accent hover:text-accent transition"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                      <span className="truncate max-w-[160px]">{pick(category.name_bn, category.name_en)}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Pinned Footer: Controls & Auth */}
          <div className="shrink-0 border-t border-primary/10 dark:border-white/10 bg-primary/[0.02] dark:bg-[#052F2E] px-4 py-4 space-y-3">
            {/* Quick Theme & Language Toggles */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-[#073B3A] px-3 py-2 text-xs font-bold text-primary dark:text-white transition hover:border-accent"
              >
                {isDark ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-primary" />}
                <span>{isDark ? pick('লাইট মোড', 'Light Mode') : pick('ডার্ক মোড', 'Dark Mode')}</span>
              </button>
              <button
                type="button"
                onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-[#073B3A] px-3 py-2 text-xs font-bold text-primary dark:text-white transition hover:border-accent"
              >
                <Globe className="h-4 w-4 text-accent" />
                <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
              </button>
            </div>

            {/* Auth Actions */}
            {!isAuthenticated ? (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAuth?.('login');
                  }}
                  className="w-full min-h-[44px] justify-center gap-1.5 text-xs font-bold"
                >
                  <LogIn className="h-4 w-4 text-accent" />
                  {pick('লগইন', 'Login')}
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAuth?.('register');
                  }}
                  className="w-full min-h-[44px] justify-center gap-1.5 text-xs font-bold"
                >
                  <UserPlus className="h-4 w-4" />
                  {pick('রেজিস্ট্রেশন', 'Register')}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDashboard?.();
                  }}
                  className="w-full min-h-[44px] justify-center gap-1.5 text-xs font-bold"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
                    ? pick('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')
                    : pick('আমার ড্যাশবোর্ড', 'My Dashboard')}
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="w-full min-h-[44px] justify-center gap-1.5 text-xs font-bold text-danger-600 dark:text-danger-400"
                >
                  <LogOut className="h-4 w-4" />
                  {pick('লগআউট করুন', 'Sign Out')}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    )}
    </>
  );
}
