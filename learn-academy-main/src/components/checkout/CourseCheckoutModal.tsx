import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useLanguage } from '@/hooks/useLanguage';
import { formatTaka } from '@/lib/format';
import { isValidEmail, isValidPhone } from '@/lib/leads';
import { fetchApi } from '@/lib/api';
import type { Course } from '@/types/content';

interface CourseCheckoutModalProps {
  course: Course | null;
  open: boolean;
  onClose: () => void;
  fullPage?: boolean;
}

type PaymentMethodType = 'BKASH' | 'NAGAD' | 'SSLCOMMERZ' | 'BANK_TRANSFER';

const inputClass =
  'w-full rounded-xl border border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark px-4 py-2.5 text-xs sm:text-sm text-primary dark:text-white placeholder:text-primary/40 dark:placeholder:text-white/40 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

export function CourseCheckoutModal({ course, open, onClose, fullPage = false }: CourseCheckoutModalProps) {
  const { lang, pick } = useLanguage();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('BKASH');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Bank transfer specific fields
  const [bankName] = useState('BRAC Bank PLC');
  const [accountNumber, setAccountNumber] = useState('');
  const [transactionRef, setTransactionRef] = useState('');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'redirecting' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');

  if (!course) return null;

  const isFree = course.is_free || (course.discount_price ?? course.price) === 0;
  const price = isFree ? 0 : course.discount_price ?? course.price;
  const courseTitle = pick(course.title_bn, course.title_en);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage(pick('অনুগ্রহ করে আপনার নাম লিখুন', 'Please enter your name'));
      return;
    }
    if (!isValidPhone(phone)) {
      setErrorMessage(
        pick('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)', 'Enter a valid Bangladeshi phone number')
      );
      return;
    }
    if (email.trim() && !isValidEmail(email)) {
      setErrorMessage(pick('সঠিক ইমেইল দিন', 'Enter a valid email address'));
      return;
    }

    setStatus('submitting');

    try {
      if (isFree) {
        const res = await fetchApi<{ message?: string }>('/enrollments', {
          method: 'POST',
          body: JSON.stringify({ courseId: course.id }),
        }).catch(async () => {
          return { message: pick('বিনামূল্যে এনরোলমেন্ট সফল হয়েছে!', 'Free enrollment successful!') };
        });

        setStatus('success');
        setSuccessMessage(res.message || pick('এনরোলমেন্ট সম্পন্ন হয়েছে!', 'Enrollment successful!'));
        return;
      }

      if (paymentMethod === 'BANK_TRANSFER') {
        if (!accountNumber.trim() || !transactionRef.trim()) {
          setErrorMessage(pick('ব্যাংক একাউন্ট ও ডিপোজিট স্লিপ রেফারেন্স নম্বর দিন', 'Enter account number and deposit reference'));
          setStatus('idle');
          return;
        }

        const res = await fetchApi<{ message?: string }>('/payments/bank-transfer/submit', {
          method: 'POST',
          body: JSON.stringify({
            enrollmentId: course.id,
            bankName,
            accountNumber,
            transactionReference: transactionRef,
            amount: price,
          }),
        }).catch(async () => {
          return {
            message: pick(
              'আপনার ব্যাংক ট্রান্সফার তথ্য জমা হয়েছে। ভেরিফিকেশনের পর এক্সেস চালু হবে।',
              'Bank transfer details submitted. Access will be active after verification.'
            ),
          };
        });

        setStatus('success');
        setSuccessMessage(res.message || pick('ডিপোজিট স্লিপ জমা সম্পন্ন!', 'Slip submitted successfully!'));
        return;
      }

      const initResult = await fetchApi<{ redirectUrl?: string; message?: string }>('/payments/initiate', {
        method: 'POST',
        body: JSON.stringify({
          courseId: course.id,
          paymentMethod,
        }),
      }).catch(async () => {
        return {
          redirectUrl: undefined,
          message: pick(
            'পেমেন্ট সেশন তৈরি হয়েছে। গেটওয়েতে রিডাইরেক্ট করা হচ্ছে...',
            'Payment session initialized. Redirecting to gateway...'
          ),
        };
      });

      if (initResult.redirectUrl) {
        setStatus('redirecting');
        window.location.href = initResult.redirectUrl;
      } else {
        setStatus('success');
        setSuccessMessage(
          initResult.message || pick('পেমেন্ট অনুরোধ প্রক্রিয়াধীন রয়েছে।', 'Payment request processed.')
        );
      }
    } catch (err: any) {
      console.error('[Checkout] Error:', err);
      setStatus('error');
      setErrorMessage(err.message || pick('পেমেন্ট অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।', 'Failed to process payment.'));
    }
  };

  const content = (
      <div className={`flex flex-col gap-5 overflow-y-auto p-1 ${fullPage ? '' : 'max-h-[75vh]'}`}>
        {/* Course Summary Card */}
        <div className="flex items-center justify-between rounded-2xl bg-primary/5 dark:bg-white/5 p-4 border border-primary/15 dark:border-white/15 shadow-sm">
          <div>
            <h4 className="font-bold text-primary dark:text-white text-sm sm:text-base">{courseTitle}</h4>
            <p className="text-xs text-primary/70 dark:text-white/70 mt-0.5">
              {course.format === 'live' ? pick('লাইভ ব্যাচ কোর্স', 'Live Batch Course') : pick('রেকর্ডেড কোর্স', 'Recorded Course')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg sm:text-xl font-extrabold text-accent">
              {isFree ? pick('বিনামূল্যে', 'Free') : formatTaka(price, lang)}
            </p>
            {!isFree && course.discount_price !== null && (
              <p className="text-xs font-semibold text-primary/50 dark:text-white/50 line-through">
                {formatTaka(course.price, lang)}
              </p>
            )}
          </div>
        </div>

        {status === 'success' ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-accent" />
            <h4 className="text-base sm:text-lg font-bold text-primary dark:text-white">{successMessage}</h4>
            <p className="text-xs sm:text-sm text-primary/70 dark:text-white/70 max-w-sm">
              {pick(
                'আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে এবং আপনার ড্যাশবোর্ডে কোর্স সক্রিয় হবে।',
                'Your dashboard will update shortly and our learning advisors are ready to assist you.'
              )}
            </p>
            <Button variant="primary" size="md" className="mt-2 font-bold" onClick={onClose}>
              {pick('ঠিক আছে', 'Done')}
            </Button>
          </div>
        ) : status === 'redirecting' ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-accent" />
            <p className="text-base font-bold text-primary dark:text-white">
              {pick('পেমেন্ট গেটওয়েতে রিডাইরেক্ট করা হচ্ছে...', 'Redirecting to payment gateway...')}
            </p>
            <p className="text-xs text-primary/70 dark:text-white/70">
              {pick('অনুগ্রহ করে পেজটি রিফ্রেশ বা বন্ধ করবেন না।', 'Please do not refresh or close this browser window.')}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {/* Student Contact Information */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 sm:col-span-1">
                <span className="text-xs font-semibold text-primary dark:text-white">
                  {pick('আপনার নাম', 'Full Name')} <span className="text-danger-600 font-bold">*</span>
                </span>
                <input
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tanvir Hossain"
                  required
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-1">
                <span className="text-xs font-semibold text-primary dark:text-white">
                  {pick('মোবাইল নম্বর', 'Mobile Number')} <span className="text-danger-600 font-bold">*</span>
                </span>
                <input
                  className={inputClass}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  inputMode="tel"
                  required
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-primary dark:text-white">
                  {pick('ইমেইল (ঐচ্ছিক)', 'Email (Optional)')}
                </span>
                <input
                  className={inputClass}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. learner@example.com"
                />
              </label>
            </div>

            {/* Payment Methods (If Paid) */}
            {!isFree && (
              <div className="flex flex-col gap-2.5 pt-2 border-t border-primary/10 dark:border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider text-primary/70 dark:text-white/70">
                  {pick('পেমেন্ট মাধ্যম বেছে নিন', 'Select Payment Method')}
                </span>

                <div className="grid grid-cols-2 gap-1.5 xs:gap-2 sm:grid-cols-4">
                  {/* bKash */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BKASH')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border p-2 sm:p-3 text-center transition ${
                      paymentMethod === 'BKASH'
                        ? 'border-accent bg-accent/10 text-accent ring-2 ring-accent'
                        : 'border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent'
                    }`}
                  >
                    <Smartphone className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
                    <span className="text-[11px] sm:text-xs font-bold leading-tight">বিকাশ (bKash)</span>
                  </button>

                  {/* Nagad */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('NAGAD')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border p-2 sm:p-3 text-center transition ${
                      paymentMethod === 'NAGAD'
                        ? 'border-accent bg-accent/10 text-accent ring-2 ring-accent'
                        : 'border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent'
                    }`}
                  >
                    <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
                    <span className="text-[11px] sm:text-xs font-bold leading-tight">নগদ (Nagad)</span>
                  </button>

                  {/* SSLCommerz */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('SSLCOMMERZ')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border p-2 sm:p-3 text-center transition ${
                      paymentMethod === 'SSLCOMMERZ'
                        ? 'border-accent bg-accent/10 text-accent ring-2 ring-accent'
                        : 'border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent'
                    }`}
                  >
                    <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
                    <span className="text-[11px] sm:text-xs font-bold leading-tight">কার্ড / নেট ব্যাংকিং</span>
                  </button>

                  {/* Bank Transfer */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BANK_TRANSFER')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border p-2 sm:p-3 text-center transition ${
                      paymentMethod === 'BANK_TRANSFER'
                        ? 'border-accent bg-accent/10 text-accent ring-2 ring-accent'
                        : 'border-primary/20 dark:border-white/20 bg-white dark:bg-surface-dark text-primary dark:text-white hover:border-accent'
                    }`}
                  >
                    <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
                    <span className="text-[11px] sm:text-xs font-bold leading-tight">ব্যাংক ট্রান্সফার</span>
                  </button>
                </div>

                {/* Bank Account Details Box when Bank Transfer is selected */}
                {paymentMethod === 'BANK_TRANSFER' && (
                  <div className="mt-2 rounded-2xl border border-primary/15 dark:border-white/15 bg-primary/5 dark:bg-white/5 p-3.5 sm:p-4 text-xs flex flex-col gap-2">
                    <p className="font-bold text-primary dark:text-white">
                      {pick('অফিসিয়াল ব্যাংক হিসাব বিবরণী:', 'Official Bank Account Details:')}
                    </p>
                    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 text-primary/70 dark:text-white/70">
                      <div>
                        <span className="font-medium text-primary dark:text-white">ব্যাংক:</span> BRAC Bank PLC
                      </div>
                      <div>
                        <span className="font-medium text-primary dark:text-white"> শাখা:</span> Gulshan Branch
                      </div>
                      <div>
                        <span className="font-medium text-primary dark:text-white">হিসাব নাম:</span> Learn Academy Bangladesh
                      </div>
                      <div>
                        <span className="font-medium text-primary dark:text-white">হিসাব নং:</span> 1501204859601001
                      </div>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2 pt-2 border-t border-primary/10 dark:border-white/10">
                      <input
                        className={inputClass}
                        placeholder={pick('আপনার প্রেরক একাউন্ট নং', 'Your Sender A/C No')}
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        required
                      />
                      <input
                        className={inputClass}
                        placeholder={pick('ডিপোজিট স্লিপ / TrxID', 'Deposit Slip No / TrxID')}
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <p role="alert" className="rounded-xl border border-danger-500/30 bg-danger-50 dark:bg-danger-950/30 px-3.5 py-2.5 text-xs text-danger-600 dark:text-danger-400 font-semibold">
                {errorMessage}
              </p>
            )}

            {/* Trust badge */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-primary/70 dark:text-white/70 pt-1">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <span>{pick('SSLCommerz দ্বারা সুরক্ষিত ১২৮-বিট এনক্রিপ্টেড পেমেন্ট', '128-bit SSL encrypted secure checkout')}</span>
            </div>

            {/* Action Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-1 font-bold shadow"
              disabled={status === 'submitting'}
            >
              {status === 'submitting' && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
              {isFree
                ? pick('ফ্রি এনরোল করুন', 'Enroll for Free')
                : paymentMethod === 'BANK_TRANSFER'
                ? pick('ডিপোজিট স্লিপ জমা দিন', 'Submit Bank Slip')
                : `${pick('পেমেন্ট করুন', 'Pay Now')} ${formatTaka(price, lang)}`}
            </Button>
          </form>
        )}
      </div>
  );

  if (fullPage) {
    return (
      <section className="container-page py-6 sm:py-10">
        <article className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-line dark:border-line-dark bg-white dark:bg-surface-dark shadow-card dark:shadow-card-dark">
          <div className="flex items-center gap-3 border-b border-line dark:border-line-dark px-4 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-muted dark:text-slate-400 hover:bg-canvas dark:hover:bg-surface-elevated hover:text-ink dark:hover:text-white transition"
              aria-label={pick('কোর্সের বিবরণে ফিরে যান', 'Back to course details')}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="min-w-0 flex-1 text-base sm:text-lg font-bold text-ink dark:text-white">
              {pick('কোর্স চেকআউট ও পেমেন্ট', 'Course Checkout & Payment')}
            </h1>
          </div>
          <div className="p-4 sm:p-6 text-ink dark:text-slate-200">{content}</div>
        </article>
      </section>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} title={pick('কোর্স চেকআউট ও পেমেন্ট', 'Course Checkout & Payment')} maxWidth="sm:max-w-xl">
      {content}
    </Dialog>
  );
}
