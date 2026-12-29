import { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Lock,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ADMIN_NAV_SECTIONS, type AdminNavItem } from './adminNavConfig';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const { user, logout } = useAuth();
  const { pick } = useLanguage();
  const { path, navigate } = useRouter();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const handleNavClick = (item: AdminNavItem) => {
    navigate(item.path);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-hidden">
      {/* Brand & Workspace Header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-primary/10 dark:border-white/10">
        <div
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2.5 cursor-pointer overflow-hidden group"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm group-hover:scale-105 transition-transform">
            <GraduationCap className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <span className="font-extrabold text-sm tracking-tight text-primary dark:text-white">
                Learn<span className="text-accent">Academy</span>
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-wider text-accent">
                LMS Control Panel
              </span>
            </div>
          )}
        </div>

        {/* Desktop Collapse Toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-primary/15 dark:border-white/15 text-primary/70 dark:text-white/70 hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent transition"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar drawer"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl text-primary/70 dark:text-white/70 hover:bg-primary/5 dark:hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-5">
        {ADMIN_NAV_SECTIONS.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {!collapsed && (
              <p className="px-3 text-[10px] font-bold tracking-wider text-primary/60 dark:text-white/60 uppercase">
                {pick(section.titleBn, section.titleEn)}
              </p>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/admin'
                  ? path === '/admin' || path === '/admin/' || path === '/admin/overview'
                  : path.startsWith(item.path);

              const isRestricted = item.superAdminOnly && !isSuperAdmin;

              return (
                <button
                  key={item.id}
                  type="button"
                  title={collapsed ? pick(item.labelBn, item.labelEn) : undefined}
                  disabled={isRestricted}
                  onClick={() => handleNavClick(item)}
                  className={`group flex w-full min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : isRestricted
                      ? 'text-primary/30 dark:text-white/30 cursor-not-allowed'
                      : 'text-primary/80 dark:text-white/80 hover:bg-primary/5 dark:hover:bg-white/10 hover:text-accent dark:hover:text-accent'
                  } ${collapsed ? 'justify-center px-2' : ''}`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition ${
                      isActive
                        ? 'text-white'
                        : 'text-primary/60 dark:text-white/60 group-hover:text-accent'
                    }`}
                  />
                  {!collapsed && (
                    <span className="flex-1 text-left truncate">
                      {pick(item.labelBn, item.labelEn)}
                    </span>
                  )}

                  {!collapsed && item.badge && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-accent/10 text-accent border border-accent/20'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {!collapsed && isRestricted && (
                    <Lock className="h-3 w-3 text-primary/30 dark:text-white/30" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="shrink-0 p-3 border-t border-primary/10 dark:border-white/10 bg-primary/5 dark:bg-white/5">
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white font-bold text-xs">
              <ShieldCheck className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <p className="text-xs font-bold text-primary dark:text-white truncate">{user?.fullName}</p>
                <p className="text-[10px] text-primary/70 dark:text-white/70 leading-none">{user?.role}</p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/admin/login');
              }}
              title={pick('লগআউট', 'Sign Out')}
              className="rounded-lg p-1.5 text-primary/60 dark:text-white/60 hover:bg-danger-50 dark:hover:bg-danger-950/50 hover:text-danger-600 dark:hover:text-danger-400 transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-primary/10 dark:border-white/10 bg-white dark:bg-surface-dark transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Backdrop & Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop blur */}
          <div
            className="fixed inset-0 bg-primary/60 dark:bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer container */}
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-surface-dark border-r border-primary/10 dark:border-white/10 shadow-lift dark:shadow-lift-dark">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
