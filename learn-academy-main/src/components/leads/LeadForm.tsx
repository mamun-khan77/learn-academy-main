import { useState, type FormEvent, type ReactNode } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { isValidEmail, isValidPhone, submitLead, type LeadInput } from '@/lib/leads';
import type { LeadKind } from '@/types/content';

interface LeadFormProps {
  kind: LeadKind;
  courseId?: string;
  workshopId?: string;
  withCompany?: boolean;
  submitLabel: string;
  successMessage: string;
}

interface FormValues {
  name: string;
  phone: string;
  email: string;
  company: string;
  teamSize: string;
  message: string;
}

const EMPTY_VALUES: FormValues = {
  name: '',
  phone: '',
  email: '',
  company: '',
  teamSize: '',
  message: '',
};

const inputClass =
  'w-full rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark px-4 py-2.5 text-xs sm:text-sm text-primary dark:text-white placeholder:text-primary/40 dark:placeholder:text-white/40 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

export function LeadForm({
  kind,
  courseId,
  workshopId,
  withCompany = false,
  submitLabel,
  successMessage,
}: LeadFormProps) {
  const { pick } = useLanguage();
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const update = (field: keyof FormValues) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage(null);
    }
  };

  const validate = (): Partial<Record<keyof FormValues, string>> => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (values.name.trim().length < 2) {
      next.name = pick('অনুগ্রহ করে আপনার নাম লিখুন', 'Please enter your name');
    }
    if (!isValidPhone(values.phone)) {
      next.phone = pick(
        'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)',
        'Enter a valid Bangladeshi mobile number (e.g. 01XXXXXXXXX)',
      );
    }
    if (values.email.trim() && !isValidEmail(values.email)) {
      next.email = pick('সঠিক ইমেইল দিন', 'Enter a valid email address');
    }
    if (withCompany) {
      if (values.company.trim().length < 2) {
        next.company = pick('কোম্পানির নাম লিখুন', 'Enter your company name');
      }
      const teamSize = Number(values.teamSize);
      if (!Number.isInteger(teamSize) || teamSize < 1) {
        next.teamSize = pick('টিমের সদস্য সংখ্যা লিখুন', 'Enter your team size');
      }
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: LeadInput = {
      kind,
      name: values.name,
      phone: values.phone,
      email: values.email,
      courseId,
      workshopId,
      company: withCompany ? values.company : undefined,
      teamSize: withCompany ? Number(values.teamSize) : undefined,
      message: values.message.trim() || undefined,
    };

    setStatus('submitting');
    try {
      const result = await submitLead(input);
      if (result.ok) {
        setStatus('success');
        setValues(EMPTY_VALUES);
      } else {
        setStatus('error');
        setErrorMessage(
          result.error ?? pick('অনুরোধ পাঠানো যায়নি। একটু পর আবার চেষ্টা করুন।', 'Failed to submit. Please try again.'),
        );
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : pick('অনুরোধ পাঠানো যায়নি। একটু পর আবার চেষ্টা করুন।', 'Failed to submit. Please try again.'),
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-8 text-center">
        <CheckCircle2 className="h-12 w-12 text-accent" />
        <p className="text-base font-bold text-primary dark:text-white">{successMessage}</p>
        <p className="text-xs sm:text-sm text-primary/70 dark:text-white/70">
          {pick(
            'আমাদের টিম দ্রুত আপনার সাথে যোগাযোগ করবে।',
            'Our representative will contact you shortly.',
          )}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <Field label={pick('আপনার নাম', 'Full name')} error={errors.name} required>
        <input
          type="text"
          value={values.name}
          onChange={update('name')}
          autoComplete="name"
          placeholder={pick('আপনার পুরো নাম লিখুন', 'Enter your full name')}
          className={inputClass}
        />
      </Field>

      <Field label={pick('মোবাইল নম্বর', 'Mobile number')} error={errors.phone} required>
        <input
          type="tel"
          value={values.phone}
          onChange={update('phone')}
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          className={inputClass}
        />
      </Field>

      <Field label={pick('ইমেইল ঠিকানা (ঐচ্ছিক)', 'Email address (optional)')} error={errors.email}>
        <input
          type="email"
          value={values.email}
          onChange={update('email')}
          autoComplete="email"
          placeholder="you@example.com"
          className={inputClass}
        />
      </Field>

      {withCompany && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={pick('কোম্পানির নাম', 'Company name')} error={errors.company} required>
            <input
              type="text"
              value={values.company}
              onChange={update('company')}
              autoComplete="organization"
              placeholder={pick('আপনার প্রতিষ্ঠান', 'Your company')}
              className={inputClass}
            />
          </Field>
          <Field label={pick('টিম সাইজ', 'Team size')} error={errors.teamSize} required>
            <input
              type="number"
              min={1}
              value={values.teamSize}
              onChange={update('teamSize')}
              placeholder="10"
              className={inputClass}
            />
          </Field>
        </div>
      )}

      <Field label={pick('আপনার বার্তা (ঐচ্ছিক)', 'Message (optional)')}>
        <textarea
          rows={3}
          value={values.message}
          onChange={update('message')}
          placeholder={pick('আপনার প্রয়োজন বিস্তারিত লিখুন...', 'Tell us more about your needs...')}
          className={inputClass}
        />
      </Field>

      {errorMessage && (
        <p className="rounded-xl border border-danger-500/30 bg-danger-50 dark:bg-danger-950/20 p-3 text-xs font-semibold text-danger-600 dark:text-danger-400">
          {errorMessage}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={status === 'submitting'}
        className="mt-2 w-full font-bold shadow"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-1" />
            {pick('পাঠানো হচ্ছে...', 'Submitting...')}
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs sm:text-sm font-semibold text-primary dark:text-white">
      <span className="flex items-center gap-1">
        {label}
        {required && <span className="text-danger-600 font-bold">*</span>}
      </span>
      {children}
      {error && <span className="text-[11px] font-medium text-danger-600 dark:text-danger-400">{error}</span>}
    </label>
  );
}
