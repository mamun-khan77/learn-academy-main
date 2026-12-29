import type { ComponentType } from 'react';
import {
  AlertCircle,
  Database,
  ExternalLink,
  Layers,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from '@/hooks/useRouter';

interface ModulePlaceholderProps {
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  prismaModel: string;
  databaseTable: string;
  targetPhase: string;
  icon: ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
}

export function ModulePlaceholder({
  titleBn,
  titleEn,
  descriptionBn,
  descriptionEn,
  prismaModel,
  databaseTable,
  targetPhase,
  icon: Icon,
  superAdminOnly,
}: ModulePlaceholderProps) {
  const { pick } = useLanguage();
  const { navigate } = useRouter();

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Module Title & Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-line dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-primary dark:text-accent">
              Admin / {titleEn}
            </span>
            {superAdminOnly && (
              <span className="rounded bg-primary/10 dark:bg-accent/15 px-1.5 py-0.5 text-[10px] font-bold text-primary dark:text-accent border border-primary/20 dark:border-accent/30">
                SUPER ADMIN
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink dark:text-white flex items-center gap-2.5">
            <Icon className="h-6 w-6 text-primary dark:text-accent" />
            {pick(titleBn, titleEn)}
          </h1>
          <p className="text-xs text-ink-muted dark:text-slate-400 mt-0.5">
            {pick(descriptionBn, descriptionEn)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
            <RefreshCw className="h-3.5 w-3.5" />
            {pick('রিফ্রেশ', 'Refresh')}
          </Button>
          <Button variant="primary" size="sm" className="gap-1.5 text-xs font-semibold shadow-sm">
            <Plus className="h-3.5 w-3.5" />
            {pick('নতুন যোগ করুন', 'Add New')}
          </Button>
        </div>
      </div>

      {/* Target Phase Scaffold Notification Card */}
      <div className="rounded-2xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent border border-primary/20 dark:border-accent/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink dark:text-white">
                {pick('মডিউল স্ট্রাকচার প্রস্তুত (Phase 2 Scaffold)', 'Module Architecture Ready')}
              </h3>
              <p className="text-xs text-ink-muted dark:text-slate-300 mt-1 max-w-xl">
                {pick(
                  `এই মডিউলটি PostgreSQL ডাটাবেজের '${databaseTable}' টেবিলের সাথে সংযুক্ত রয়েছে। সম্পূর্ণ ইন্টারেক্টিভ ম্যানেজমেন্ট ও ডেটা টেবিল ${targetPhase}-এ বাস্তবায়িত হবে।`,
                  `This module is routed and mapped to the '${databaseTable}' database table. Full interactive CRUD workflows and filtering arrive in ${targetPhase}.`
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-canvas-dark px-3 py-1.5 text-xs font-mono text-ink dark:text-slate-200">
              <Database className="h-3.5 w-3.5 text-accent" />
              <span>Model: {prismaModel}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-canvas-dark px-3 py-1.5 text-xs font-mono text-ink dark:text-slate-200">
              <Layers className="h-3.5 w-3.5 text-accent" />
              <span>Table: {databaseTable}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Table Skeleton */}
      <div className="rounded-2xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark overflow-hidden shadow-sm">
        <div className="p-4 border-b border-line dark:border-line-dark flex items-center justify-between">
          <h4 className="font-bold text-xs text-ink dark:text-white flex items-center gap-2">
            <Database className="h-4 w-4 text-accent" />
            {pick('ডেটা রেকর্ড ও ম্যানেজমেন্ট প্রিভিউ', 'Data Records Preview')}
          </h4>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/records')}
            className="text-xs font-semibold gap-1.5"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {pick('ডেটা রেকর্ড সেন্টারে যান', 'Open Data Records Center')}
          </Button>
        </div>

        <div className="p-6">
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 rounded-xl border border-line dark:border-line-dark bg-canvas/60 dark:bg-canvas-dark/60 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-line dark:bg-surface-darker" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-40 rounded bg-line dark:bg-surface-darker" />
                    <div className="h-2.5 w-24 rounded bg-line dark:bg-surface-darker" />
                  </div>
                </div>
                <div className="h-6 w-20 rounded bg-line dark:bg-surface-darker" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

