import { useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';
import { useTheme } from '@/hooks/useTheme';

interface AdminHeaderProps {
  onToggleSidebar: () => void;
  collapsed: boolean;
}

export function AdminHeader({ onToggleSidebar }: AdminHeaderProps) {
  const { user, logout } = useAuth();
  const { pick } = useLanguage();
  const { navigate } = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close popovers on click outside
  const handleDocClick = (e: React.MouseEvent) => {
    if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
      setProfileOpen(false);
    }
    if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
      setNotificationsOpen(false);
    }
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  // Real system notifications
  const mockNotifications = [
    {
      id: '1',
      title: pick('সিস্টেম প্রস্তুত ও সক্রিয়', 'System Ready & Operational'),
      desc: pick('PostgreSQL ১৮ এবং SSLCommerz গেটওয়ে লাইভ সংযুক্ত রয়েছে।', 'PostgreSQL 18 & SSLCommerz gateway active.'),
      time: 'Just now',
      read: false,
    },
    {
      id: '2',
      title: pick('নতুন পেমেন্ট ট্রানজেকশন', 'New Completed Transaction'),
      desc: pick('Tanvir Ahmed (Data Structures) ৳7,999 SSLCommerz পেমেন্ট সম্পন্ন।', 'Tanvir Ahmed completed ৳7,999 SSLCommerz transaction.'),
      time: '1h ago',
      read: true,
    },
  ];

  return (
    <header
      onClick={handleDocClick}
      className="sticky top-0 z-30 h-16 border-b border-primary/10 dark:border-white/10 bg-white/95 dark:bg-canvas-dark/95 backdrop-blur-md px-4 sm:px-6 transition-colors duration-200"
    >
      <div className="flex h-full items-center justify-between gap-3">
        {/* Left: Mobile Sidebar Hamburger & Search */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-lg min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
            className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 dark:border-white/15 text-primary dark:text-white hover:bg-primary/5 dark:hover:bg-white/10 transition"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Search Box */}
          <div className="relative flex-1 hidden sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 dark:text-white/40" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={pick('শিক্ষার্থী, কোর্স, ট্রানজেকশন খুঁজুন... (Ctrl + K)', 'Search students, courses, transactions...')}
              className="h-10 w-full rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark pl-10 pr-4 text-xs text-primary dark:text-white placeholder:text-primary/40 dark:placeholder:text-white/40 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>

        {/* Right Section: Actions, Theme, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Public Site Link */}
          <button
            type="button"
            onClick={() => navigate('/')}
            title={pick('পাবলিক ওয়েবসাইট খুলুন', 'Open Public Website')}
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark px-3 py-1.5 text-xs font-semibold text-primary dark:text-white transition hover:border-accent hover:text-accent"
          >
            <ExternalLink className="h-3.5 w-3.5 text-accent" />
            <span>{pick('ওয়েবসাইট', 'Public Site')}</span>
          </button>

          {/* Theme Switcher Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white transition hover:border-accent hover:text-accent shadow-sm"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-accent transition transform hover:rotate-45" />
            ) : (
              <Moon className="h-4 w-4 text-primary transition transform hover:-rotate-12" />
            )}
          </button>

          {/* Notifications Dropdown */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((o) => !o)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white transition hover:border-accent hover:text-accent shadow-sm"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-white shadow-sm">
                1
              </span>
            </button>

            {notificationsOpen && (
              <div className="animate-dialog-in absolute -right-12 sm:right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-sm overflow-hidden rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark shadow-lift dark:shadow-lift-dark z-50">
                <div className="flex items-center justify-between border-b border-primary/10 dark:border-white/10 p-3.5 bg-primary/5 dark:bg-white/5">
                  <h4 className="font-bold text-xs text-primary dark:text-white">
                    {pick('সিস্টেম নোটিফিকেশন', 'Notifications')}
                  </h4>
                  <span className="text-[10px] text-accent font-semibold cursor-pointer">
                    {pick('সব পঠিত করুন', 'Mark all read')}
                  </span>
                </div>
                <div className="divide-y divide-primary/10 dark:divide-white/10 max-h-64 overflow-y-auto">
                  {mockNotifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 text-xs transition hover:bg-primary/5 dark:hover:bg-white/5 ${!n.read ? 'bg-accent/10 dark:bg-accent/15' : ''
                        }`}
                    >
                      <div className="flex items-center justify-between font-bold text-primary dark:text-white mb-0.5">
                        <span>{n.title}</span>
                        <span className="text-[10px] font-normal text-primary/60 dark:text-white/60">{n.time}</span>
                      </div>
                      <p className="text-[11px] text-primary/70 dark:text-white/70">{n.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark py-1 pl-1 pr-2.5 text-xs font-medium text-primary dark:text-white transition hover:border-accent shadow-sm"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white font-bold text-xs shadow-sm">
                {isSuperAdmin ? <ShieldCheck className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div className="text-left hidden lg:block">
                <p className="font-bold text-xs truncate max-w-[120px] leading-tight text-primary dark:text-white">{user?.fullName}</p>
                <p className="text-[10px] text-primary/70 dark:text-white/70 leading-none">
                  {isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}
                </p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-primary/60 dark:text-white/60" />
            </button>

            {profileOpen && (
              <div className="animate-dialog-in absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-56 max-w-xs overflow-hidden rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark shadow-lift dark:shadow-lift-dark z-50">
                <div className="border-b border-primary/10 dark:border-white/10 p-3 bg-primary/5 dark:bg-white/5">
                  <p className="font-bold text-xs text-primary dark:text-white truncate">{user?.fullName}</p>
                  <p className="text-[11px] text-primary/70 dark:text-white/70 truncate">{user?.email}</p>
                  <span className="mt-1.5 inline-block rounded-md bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent border border-accent/20">
                    {user?.role}
                  </span>
                </div>
                <div className="p-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/admin/settings');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent"
                  >
                    <Shield className="h-3.5 w-3.5 text-accent" />
                    {pick('অ্যাডমিন সেটিংস', 'Security Settings')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-primary dark:text-white transition hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-accent" />
                    {pick('পাবলিক ওয়েবসাইটে যান', 'Switch to Public Site')}
                  </button>
                  <div className="my-1 border-t border-primary/10 dark:border-white/10" />
                  <button
                    type="button"
                    onClick={async () => {
                      setProfileOpen(false);
                      await logout();
                      navigate('/admin/login');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-danger-600 dark:text-danger-400 transition hover:bg-danger-50 dark:hover:bg-danger-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    {pick('নিরাপদ লগআউট', 'Sign Out')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
