import { useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileCheck,
  Layers,
  LogOut,
  RefreshCw,
  Shield,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { fetchApi } from '@/lib/api';

interface AdminDashboardModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminDashboardModal({ open, onClose }: AdminDashboardModalProps) {
  const { user, logout } = useAuth();
  const { pick } = useLanguage();

  const [reconciling, setReconciling] = useState(false);
  const [reconcileResult, setReconcileResult] = useState<string | null>(null);

  if (!open || !user) return null;

  const handleReconcile = async () => {
    setReconciling(true);
    setReconcileResult(null);
    try {
      const res = await fetchApi<{ scanned: number; reconciled: number; message: string }>(
        '/payments/admin/reconcile-pending',
        { method: 'POST' }
      );
      setReconcileResult(
        res.message ||
          pick(
            `পেমেন্ট স্ক্যান সম্পন্ন! মোট স্ক্যান: ${res.scanned ?? 0}, রিকনসাইল্ড: ${res.reconciled ?? 0}`,
            `Scan complete! Total scanned: ${res.scanned ?? 0}, reconciled: ${res.reconciled ?? 0}`
          )
      );
    } catch (err: any) {
      setReconcileResult(err.message || pick('রিকনসিলিয়েশন ব্যর্থ হয়েছে।', 'Reconciliation failed.'));
    } finally {
      setReconciling(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={pick('অ্যাডমিনিস্ট্রেটর কন্ট্রোল প্যানেল', 'Administrator Control Panel')}>
      <div className="flex flex-col gap-5 max-h-[75vh] overflow-y-auto p-1">
        {/* Admin Profile Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-primary/5 dark:bg-white/5 p-3.5 sm:p-4 border border-primary/15 dark:border-white/15">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white font-bold text-lg shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h4 className="font-bold text-primary dark:text-white text-sm sm:text-base truncate">{user.fullName}</h4>
                <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-accent border border-accent/20 shrink-0">
                  {user.role === 'SUPER_ADMIN' ? pick('সুপার অ্যাডমিন', 'Super Admin') : pick('অ্যাডমিন', 'Admin')}
                </span>
              </div>
              <p className="text-xs text-primary/70 dark:text-white/70 truncate">{user.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              onClose();
            }}
            className="self-end sm:self-auto shrink-0 text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-950/40 hover:text-danger-700"
            aria-label={pick('লগআউট', 'Logout')}
          >
            <LogOut className="h-4 w-4 mr-1" />
            {pick('লগআউট', 'Logout')}
          </Button>
        </div>

        {/* System & Database Status Overview */}
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-3 text-center">
            <Database className="h-5 w-5 text-accent mx-auto mb-1" />
            <p className="text-[11px] text-primary/70 dark:text-white/70">{pick('ডাটাবেজ', 'Database')}</p>
            <p className="font-bold text-xs text-primary dark:text-white">PostgreSQL 18</p>
          </div>
          <div className="rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-3 text-center">
            <Shield className="h-5 w-5 text-accent mx-auto mb-1" />
            <p className="text-[11px] text-primary/70 dark:text-white/70">{pick('পেমেন্ট গেটওয়ে', 'Gateways')}</p>
            <p className="font-bold text-xs text-primary dark:text-white">bKash/Nagad/SSL</p>
          </div>
          <div className="rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-3 text-center">
            <Layers className="h-5 w-5 text-accent mx-auto mb-1" />
            <p className="text-[11px] text-primary/70 dark:text-white/70">{pick('কোর্স ক্যাটালগ', 'Courses')}</p>
            <p className="font-bold text-xs text-primary dark:text-white">12 Live Courses</p>
          </div>
          <div className="rounded-xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-3 text-center">
            <Users className="h-5 w-5 text-accent mx-auto mb-1" />
            <p className="text-[11px] text-primary/70 dark:text-white/70">{pick('ব্যবহারকারী ভূমিকা', 'Auth Role')}</p>
            <p className="font-bold text-xs text-primary dark:text-white">{user.role}</p>
          </div>
        </div>

        {/* Payment Operations */}
        <div className="rounded-2xl border border-primary/15 dark:border-white/15 bg-white dark:bg-surface-dark p-4 flex flex-col gap-3">
          <h4 className="font-bold text-primary dark:text-white text-sm flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-accent" />
            {pick('পেমেন্ট ও রিকনসিলিয়েশন অপারেশন', 'Payment & Reconciliation Operations')}
          </h4>
          <p className="text-xs text-primary/75 dark:text-white/75">
            {pick(
              'অটোমেটিক ব্যাকগ্রাউন্ড পেমেন্ট ট্র্যাকিং এবং পেন্ডিং পেমেন্ট স্ট্যাটাস সিঙ্ক করুন।',
              'Trigger automatic reconciliation for pending gateway transactions and audit records.'
            )}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              disabled={reconciling}
              onClick={handleReconcile}
              className="gap-1.5 text-xs font-semibold"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${reconciling ? 'animate-spin' : ''}`} />
              {reconciling ? pick('স্ক্যান চলছে...', 'Scanning...') : pick('পেন্ডিং পেমেন্ট রিকনসাইল করুন', 'Reconcile Pending')}
            </Button>
          </div>

          {reconcileResult && (
            <div className="flex items-center gap-2 rounded-xl bg-accent/10 p-2.5 text-xs text-accent border border-accent/20 mt-1">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
              <span>{reconcileResult}</span>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
