import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Moon,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';
import { useTheme } from '@/hooks/useTheme';

export function AdminLoginPage() {
  const { pick } = useLanguage();
  const { loginAdmin, logout } = useAuth();
  const { navigate } = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successRole, setSuccessRole] = useState<string | null>(null);

  const fillSuperAdmin = () => {
    setEmail('admin@khanacademy.edu.bd');
    setPassword('Admin@KhanAcademy2026!');
    setErrorMessage(null);
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage(pick('অ্যাডমিন ইমেইল প্রদান করুন।', 'Please enter admin email address.'));
      return;
    }
    if (!password) {
      setErrorMessage(pick('পাসওয়ার্ড প্রদান করুন।', 'Please enter your password.'));
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginAdmin(email.trim(), password);

      // Enforce strict backend-aligned role restriction: ONLY ADMIN and SUPER_ADMIN
      if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        await logout();
        setErrorMessage(
          pick(
            'প্রবেশাধিকার সংরক্ষিত: এই পোর্টালটি শুধুমাত্র প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটরদের জন্য নির্ধারিত। শিক্ষার্থী অ্যাকাউন্ট দিয়ে প্রবেশ নিষেধ।',
            'Access Denied: This portal is strictly restricted to platform administrators. Students must log in via the student portal.'
          )
        );
        return;
      }

      setSuccessRole(user.role);
      setTimeout(() => {
        navigate('/admin');
      }, 700);
    } catch (err: any) {
      setErrorMessage(
        err.message || pick('ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।', 'Invalid admin credentials.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-hidden bg-canvas dark:bg-canvas-dark text-ink dark:text-slate-100 flex flex-col justify-between transition-colors duration-200">
      {/* Top Navbar */}
      <header className="border-b border-line dark:border-line-dark bg-surface/90 dark:bg-surface-dark/90 backdrop-blur-md px-3 xs:px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 xs:gap-3 min-w-0">
            <div className="flex h-9 w-9 xs:h-10 xs:w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <GraduationCap className="h-5 w-5 xs:h-6 xs:w-6" />
            </div>
            <div className="min-w-0">
              <span className="text-base xs:text-lg font-extrabold tracking-tight text-ink dark:text-white truncate">
                Learn<span className="text-accent">Academy</span>
              </span>
              <span className="hidden sm:inline-flex ml-2.5 items-center gap-1 rounded-md bg-primary/10 dark:bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-primary dark:text-accent border border-primary/20 dark:border-accent/30">
                <Shield className="h-3 w-3" />
                ADMIN PORTAL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 xs:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-elevated p-2 text-ink dark:text-slate-300 transition hover:bg-canvas dark:hover:bg-surface-elevated/80"
            >
              {isDark ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-elevated px-2.5 xs:px-3.5 py-2 text-xs font-bold text-ink dark:text-slate-200 transition hover:border-accent hover:text-accent dark:hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{pick('মূল ওয়েবসাইটে ফিরুন', 'Back to Public Website')}</span>
              <span className="sm:hidden">{pick('ওয়েবসাইট', 'Site')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center px-3 xs:px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">
          <div className="card p-5 xs:p-6 sm:p-8 shadow-lift dark:shadow-lift-dark">
            {/* Header info */}
            <div className="text-center mb-6">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white border border-primary mb-3 shadow-sm">
                <ShieldCheck className="h-7 w-7 text-accent" />
              </div>
              <h1 className="text-xl font-bold text-ink dark:text-white">
                {pick('অ্যাডমিন কন্ট্রোল প্যানেল', 'LMS Administrator Access')}
              </h1>
              <p className="text-xs text-ink-muted dark:text-slate-400 mt-1">
                {pick(
                  'নিরাপদ ব্যবস্থাপনার জন্য আপনার প্রশাসনিক ক্রিডেনশিয়াল দিয়ে প্রবেশ করুন।',
                  'Sign in with authorized administrative credentials to manage Learn Academy.'
                )}
              </p>
            </div>

            {/* Success state */}
            {successRole ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <CheckCircle2 className="h-12 w-12 text-accent animate-bounce mb-2" />
                <h3 className="text-base font-bold text-ink dark:text-white">
                  {pick('প্রশাসনিক অনুমোদন সফল!', 'Authorization Confirmed')}
                </h3>
                <p className="text-xs text-ink-muted dark:text-slate-400 mt-1">
                  {pick(
                    `${successRole === 'SUPER_ADMIN' ? 'সুপার অ্যাডমিন' : 'অ্যাডমিন'} ড্যাশবোর্ডে প্রবেশ করানো হচ্ছে...`,
                    `Redirecting to ${successRole} Dashboard...`
                  )}
                </p>
              </div>
            ) : (
              <form onSubmit={handleAdminLogin} noValidate className="flex flex-col gap-4">
                {/* Error Banner */}
                {errorMessage && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-danger-50 dark:bg-danger-950/40 p-3.5 text-xs text-danger-700 dark:text-danger-300 border border-danger-200 dark:border-danger-800 animate-fade-up">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-danger-500" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Email Field */}
                <div>
                  <label className="block text-xs font-semibold text-ink dark:text-slate-200 mb-1.5">
                    {pick('অ্যাডমিনিস্ট্রেটর ইমেইল', 'Administrator Email')}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted dark:text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@khanacademy.edu.bd"
                      className="w-full rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated pl-10 pr-4 py-2.5 text-xs sm:text-sm text-ink dark:text-white placeholder:text-ink-muted/60 dark:placeholder:text-slate-500 transition focus:border-accent focus:bg-surface dark:focus:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-ink dark:text-slate-200">
                      {pick('নিরাপদ পাসওয়ার্ড', 'Security Password')}
                    </label>
                  </div>
                  <PasswordInput
                    leftIcon={<Lock className="h-4 w-4 text-ink-muted dark:text-slate-400" />}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated py-2.5 text-xs sm:text-sm text-ink dark:text-white placeholder:text-ink-muted/60 dark:placeholder:text-slate-500 transition focus:border-accent focus:bg-surface dark:focus:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="mt-2 w-full justify-center shadow-md h-11 text-sm font-bold"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                      {pick('অ্যাডমিন যাচাইকরণ চলছে...', 'Verifying Authority...')}
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4 mr-1.5" />
                      {pick('ড্যাশবোর্ডে প্রবেশ করুন', 'Authenticate & Sign In')}
                    </>
                  )}
                </Button>

                {/* Quick Autofill for testing */}
                <div className="mt-4 pt-4 border-t border-line dark:border-line-dark">
                  <p className="text-[11px] font-semibold text-ink-muted dark:text-slate-400 mb-2 text-center">
                    {pick('টেস্ট ক্রিডেনশিয়াল অটোফিল:', 'Test Super Admin Autofill:')}
                  </p>
                  <button
                    type="button"
                    onClick={fillSuperAdmin}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated py-2 px-3 text-xs font-bold text-ink dark:text-slate-200 transition hover:border-accent hover:text-accent dark:hover:text-accent"
                  >
                    <ShieldCheck className="h-4 w-4 text-accent" />
                    {pick('সুপার অ্যাডমিন ক্রিডেনশিয়াল পূরণ করুন', 'Fill Super Admin Credentials')}
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="text-center text-[11px] text-ink-muted dark:text-slate-500 mt-6 font-medium">
            Learn Academy LMS Platform © 2026. Enterprise Role-Based Access Control (RBAC).
          </p>
        </div>
      </main>

      {/* Footer info */}
      <footer className="border-t border-line dark:border-line-dark py-3 text-center text-[11px] text-ink-muted dark:text-slate-500 bg-surface/50 dark:bg-surface-dark/50">
        PostgreSQL 18 Database Engine • Express API Engine • Vite React Client
      </footer>
    </div>
  );
}
