import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';
import { isValidEmail, isValidPhone } from '@/lib/leads';
import type { AuthUser } from '@/lib/api';

export type AuthModalMode = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
  onSuccess?: (user: AuthUser) => void;
}

const inputClass =
  'w-full rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark pl-10 pr-4 py-2.5 text-xs sm:text-sm text-primary dark:text-white placeholder:text-primary/40 dark:placeholder:text-white/40 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

export function AuthModal({
  open,
  initialMode = 'login',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const { pick } = useLanguage();
  const { navigate } = useRouter();
  const { login, register } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successUser, setSuccessUser] = useState<AuthUser | null>(null);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setConfirmPassword('');
    setErrorMessage(null);
    setSuccessUser(null);
  };

  const handleModeSwitch = (newMode: AuthModalMode) => {
    setMode(newMode);
    setErrorMessage(null);
    setSuccessUser(null);
  };

  const fillQuickDemo = (type: 'student' | 'admin') => {
    if (type === 'student') {
      setEmail('student.demo@khanacademy.edu.bd');
      setPassword('Student@KhanAcademy2026!');
    } else {
      setEmail('admin@khanacademy.edu.bd');
      setPassword('Admin@KhanAcademy2026!');
    }
    setErrorMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (mode === 'login') {
      if (!email.trim() || !isValidEmail(email.trim())) {
        setErrorMessage(pick('সঠিক ইমেইল এড্রেস লিখুন।', 'Enter a valid email address.'));
        return;
      }
      if (!password) {
        setErrorMessage(pick('পাসওয়ার্ড লিখুন।', 'Enter your password.'));
        return;
      }

      setSubmitting(true);
      try {
        const user = await login(email.trim(), password);
        setSuccessUser(user);
        setTimeout(() => {
          onClose();
          resetForm();
          onSuccess?.(user);
        }, 800);
      } catch (err: any) {
        setErrorMessage(
          err.message || pick('ইমেইল বা পাসওয়ার্ড সঠিক নয়।', 'Invalid email or password.')
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Register mode validation
    if (fullName.trim().length < 2) {
      setErrorMessage(pick('আপনার সম্পূর্ণ নাম লিখুন (কমপক্ষে ২ অক্ষর)।', 'Please enter your full name.'));
      return;
    }
    if (!email.trim() || !isValidEmail(email.trim())) {
      setErrorMessage(pick('সঠিক ইমেইল এড্রেস দিন।', 'Enter a valid email address.'));
      return;
    }
    if (phone.trim() && !isValidPhone(phone.trim())) {
      setErrorMessage(
        pick('সঠিক বাংলাদেশি ফোন নম্বর দিন (যেমন 01XXXXXXXXX)।', 'Enter a valid Bangladeshi phone number.')
      );
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage(
        pick(
          'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে এবং একটি বড় হাতের অক্ষর ও একটি সংখ্যা থাকতে হবে।',
          'Password must be at least 8 characters with 1 uppercase letter and 1 number.'
        )
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(pick('পাসওয়ার্ড দুটি মিলছে না।', 'Passwords do not match.'));
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });
      setSuccessUser(user);
      setTimeout(() => {
        onClose();
        resetForm();
        onSuccess?.(user);
      }, 800);
    } catch (err: any) {
      setErrorMessage(
        err.message || pick('রেজিস্ট্রেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'Registration failed. Try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    mode === 'login'
      ? pick('অ্যাকাউন্টে লগইন করুন', 'Login to your Account')
      : pick('নতুন শিক্ষার্থী অ্যাকাউন্ট খুলুন', 'Create Student Account');

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="flex flex-col gap-4">
        {/* Tab switchers */}
        <div className="flex rounded-xl bg-primary/5 dark:bg-white/10 p-1 border border-primary/15 dark:border-white/15">
          <button
            type="button"
            onClick={() => handleModeSwitch('login')}
            className={`flex-1 rounded-lg py-2 text-xs sm:text-sm font-bold transition-all ${
              mode === 'login'
                ? 'bg-primary text-white shadow-sm'
                : 'text-primary/70 dark:text-white/70 hover:text-primary dark:hover:text-white'
            }`}
          >
            {pick('লগইন', 'Login')}
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('register')}
            className={`flex-1 rounded-lg py-2 text-xs sm:text-sm font-bold transition-all ${
              mode === 'register'
                ? 'bg-primary text-white shadow-sm'
                : 'text-primary/70 dark:text-white/70 hover:text-primary dark:hover:text-white'
            }`}
          >
            {pick('রেজিস্ট্রেশন', 'Register')}
          </button>
        </div>

        {/* Success Alert */}
        {successUser ? (
          <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-accent animate-bounce" />
            <h4 className="text-base font-bold text-primary dark:text-white">
              {mode === 'login'
                ? pick(`স্বাগতম, ${successUser.fullName}!`, `Welcome back, ${successUser.fullName}!`)
                : pick('রেজিস্ট্রেশন সফল হয়েছে!', 'Registration successful!')}
            </h4>
            <p className="text-xs text-primary/70 dark:text-white/70">
              {successUser.role === 'SUPER_ADMIN' || successUser.role === 'ADMIN'
                ? pick('অ্যাডমিন ড্যাশবোর্ডে রিডাইরেক্ট করা হচ্ছে...', 'Redirecting to Admin Dashboard...')
                : pick('লার্নিং ড্যাশবোর্ডে প্রবেশ করানো হচ্ছে...', 'Redirecting to your dashboard...')}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            {errorMessage && (
              <div className="flex items-start gap-2.5 rounded-xl bg-danger-50 dark:bg-danger-950/40 p-3 text-xs text-danger-700 dark:text-danger-300 border border-danger-200 dark:border-danger-800/40">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-danger-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-primary dark:text-white mb-1">
                    {pick('আপনার সম্পূর্ণ নাম *', 'Full Name *')}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 dark:text-white/40" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={pick('যেমন: তানভীর আহমেদ', 'e.g. Tanvir Ahmed')}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-primary dark:text-white mb-1">
                    {pick('মোবাইল নম্বর (ঐচ্ছিক)', 'Mobile Number (Optional)')}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 dark:text-white/40" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className={inputClass}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-primary dark:text-white mb-1">
                {pick('ইমেইল এড্রেস *', 'Email Address *')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 dark:text-white/40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-primary dark:text-white mb-1">
                {pick('পাসওয়ার্ড *', 'Password *')}
              </label>
              <PasswordInput
                leftIcon={<Lock className="h-4 w-4 text-primary/40 dark:text-white/40" />}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === 'register'
                    ? pick('কমপক্ষে ৮ অক্ষর (১টি বড় হাতের ও ১টি সংখ্যা)', 'Min 8 chars, 1 uppercase, 1 digit')
                    : '••••••••'
                }
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className={inputClass}
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-primary dark:text-white mb-1">
                  {pick('পাসওয়ার্ড নিশ্চিত করুন *', 'Confirm Password *')}
                </label>
                <PasswordInput
                  leftIcon={<Lock className="h-4 w-4 text-primary/40 dark:text-white/40" />}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              className="mt-2 w-full justify-center font-bold shadow"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  {pick('যাচাই করা হচ্ছে...', 'Processing...')}
                </>
              ) : mode === 'login' ? (
                pick('লগইন করুন', 'Sign In')
              ) : (
                pick('রেজিস্ট্রেশন সম্পন্ন করুন', 'Complete Registration')
              )}
            </Button>

            {/* Quick Demo Fill Buttons for Testing */}
            {mode === 'login' && (
              <div className="mt-3 border-t border-primary/10 dark:border-white/10 pt-3">
                <p className="text-[11px] font-semibold text-primary/70 dark:text-white/70 mb-2 text-center">
                  {pick('দ্রুত টেস্ট লগইন বাটন (এক ক্লিকে পূরণ করুন):', 'Quick Demo Login Credentials:')}
                </p>
                <div className="flex flex-col xs:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => fillQuickDemo('student')}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark py-1.5 px-2 text-xs font-bold text-primary dark:text-white transition hover:border-accent hover:text-accent"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-accent" />
                    {pick('শিক্ষার্থী ডেমো', 'Student Demo')}
                  </button>
                  <button
                    type="button"
                    onClick={() => fillQuickDemo('admin')}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark py-1.5 px-2 text-xs font-bold text-primary dark:text-white transition hover:border-accent hover:text-accent"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                    {pick('অ্যাডমিন ডেমো', 'Admin Demo')}
                  </button>
                </div>
              </div>
            )}

            {/* Footer switcher */}
            <div className="text-center text-xs text-primary/70 dark:text-white/70 mt-2">
              {mode === 'login' ? (
                <p>
                  {pick('অ্যাকাউন্ট নেই?', "Don't have an account?")}{' '}
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('register')}
                    className="font-bold text-accent underline hover:opacity-80"
                  >
                    {pick('এখানে রেজিস্ট্রেশন করুন', 'Register here')}
                  </button>
                </p>
              ) : (
                <p>
                  {pick('ইতিমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('login')}
                    className="font-bold text-accent underline hover:opacity-80"
                  >
                    {pick('লগইন করুন', 'Sign In')}
                  </button>
                </p>
              )}
            </div>
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/admin/login');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-accent underline hover:opacity-80"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {pick('অ্যাডমিন প্যানেল', 'Admin Panel')}
              </button>
            </div>
          </form>
        )}
      </div>
    </Dialog>
  );
}
