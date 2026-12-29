// ========================================================
// KhanAcademy Frontend - Record Detail Inspector Modal (2026 Redesign)
// ========================================================

import { useState } from 'react';
import { Code, Database, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '../common/StatusBadge';
import { useLanguage } from '@/hooks/useLanguage';
import { formatTaka } from '@/lib/format';
import type { EntityConfig } from './recordsConfig';

interface RecordDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: any | null;
  config: EntityConfig;
}

export function RecordDetailModal({
  isOpen,
  onClose,
  record,
  config,
}: RecordDetailModalProps) {
  const { lang, pick } = useLanguage();
  const [showJson, setShowJson] = useState(false);

  if (!isOpen || !record) return null;

  const Icon = config.icon;
  const primaryTitle = record[config.primaryField] || record.id;

  const formatDate = (val: string | null | undefined) => {
    if (!val) return '—';
    try {
      return new Date(val).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return String(val);
    }
  };

  // Filter keys for direct attribute rendering
  const excludedKeys = ['id', 'passwordHash', 'tokenHash', config.primaryField];
  const directFields = Object.keys(record).filter(
    (key) =>
      !excludedKeys.includes(key) &&
      typeof record[key] !== 'object' &&
      typeof record[key] !== 'function'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas-dark/60 dark:bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col rounded-3xl bg-surface dark:bg-surface-dark border border-line dark:border-line-dark shadow-lift dark:shadow-lift-dark">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-line dark:border-line-dark bg-canvas/40 dark:bg-surface-elevated/40">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent border border-primary/20 dark:border-accent/30 shadow-sm">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-accent">
                  {pick(config.titleBn, config.titleEn)}
                </span>
                <span className="text-[10px] font-mono rounded bg-canvas dark:bg-surface-elevated border border-line/60 dark:border-line-dark px-1.5 py-0.5 text-ink-muted dark:text-slate-400">
                  {config.tableName}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-ink dark:text-white truncate max-w-md">
                {String(primaryTitle)}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 flex items-center justify-center rounded-xl text-ink-muted dark:text-slate-400 hover:bg-canvas dark:hover:bg-surface-elevated hover:text-ink dark:hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
          {/* Primary ID & Timestamps Card */}
          <div className="rounded-2xl border border-line/70 dark:border-line-dark bg-canvas dark:bg-surface-elevated p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-ink-muted dark:text-slate-400 block text-[11px] mb-0.5 font-semibold">
                Primary ID (UUID)
              </span>
              <span className="font-mono text-ink dark:text-slate-200 select-all font-bold">
                {record.id}
              </span>
            </div>
            <div>
              <span className="text-ink-muted dark:text-slate-400 block text-[11px] mb-0.5 font-semibold">
                {pick('তৈরির সময়', 'Created At')}
              </span>
              <span className="text-ink dark:text-slate-200 font-semibold">
                {formatDate(record.createdAt)}
              </span>
            </div>
            <div>
              <span className="text-ink-muted dark:text-slate-400 block text-[11px] mb-0.5 font-semibold">
                {pick('আপডেট সময়', 'Updated At')}
              </span>
              <span className="text-ink dark:text-slate-200 font-semibold">
                {formatDate(record.updatedAt)}
              </span>
            </div>
          </div>

          {/* Record Attributes Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted dark:text-slate-400 mb-3 flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-accent" />
              {pick('রেকর্ড ফিল্ডসমূহ', 'Record Attributes')}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {directFields.map((field) => {
                const val = record[field];
                const isStatus = field.toLowerCase().includes('status') || field === 'role';
                const isPrice = field.toLowerCase().includes('price') || field === 'amount';

                return (
                  <div
                    key={field}
                    className="p-3 rounded-2xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark"
                  >
                    <span className="text-ink-muted dark:text-slate-400 block text-[11px] mb-1 font-semibold capitalize">
                      {field.replace(/([A-Z])/g, ' $1')}
                    </span>

                    {isStatus ? (
                      <StatusBadge status={String(val)} />
                    ) : isPrice && typeof val === 'number' ? (
                      <span className="font-extrabold text-accent text-sm">
                        {formatTaka(val, lang)}
                      </span>
                    ) : typeof val === 'boolean' ? (
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[11px] font-bold ${
                          val
                            ? 'bg-accent/15 text-accent border border-accent/30'
                            : 'bg-canvas text-ink-muted dark:bg-surface-elevated dark:text-slate-300'
                        }`}
                      >
                        {val ? pick('হ্যাঁ (True)', 'Yes') : pick('না (False)', 'No')}
                      </span>
                    ) : (
                      <span className="font-semibold text-ink dark:text-slate-200 break-words">
                        {val !== null && val !== undefined && val !== '' ? String(val) : '—'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Joined Relational Data Section */}
          {record.student && (
            <div className="rounded-2xl border border-line dark:border-line-dark p-4 space-y-2 bg-surface dark:bg-surface-dark">
              <h5 className="text-xs font-bold text-ink dark:text-white">
                {pick('শিক্ষার্থীর তথ্য', 'Student Details')}
              </h5>
              <div className="text-xs text-ink-muted dark:text-slate-400 flex flex-wrap gap-4 font-medium">
                <span>
                  <strong className="text-ink dark:text-white">{pick('নাম:', 'Name:')}</strong> {record.student.fullName}
                </span>
                <span>
                  <strong className="text-ink dark:text-white">{pick('ইমেইল:', 'Email:')}</strong> {record.student.email}
                </span>
                {record.student.phone && (
                  <span>
                    <strong className="text-ink dark:text-white">{pick('ফোন:', 'Phone:')}</strong> {record.student.phone}
                  </span>
                )}
              </div>
            </div>
          )}

          {record.course && (
            <div className="rounded-2xl border border-line dark:border-line-dark p-4 space-y-2 bg-surface dark:bg-surface-dark">
              <h5 className="text-xs font-bold text-ink dark:text-white">
                {pick('কোর্সের তথ্য', 'Course Details')}
              </h5>
              <div className="text-xs text-ink-muted dark:text-slate-400 flex flex-wrap gap-4 font-medium">
                <span>
                  <strong className="text-ink dark:text-white">{pick('শিরোনাম:', 'Title:')}</strong> {record.course.title}
                </span>
                {record.course.price !== undefined && (
                  <span>
                    <strong className="text-ink dark:text-white">{pick('মূল্য:', 'Price:')}</strong> {formatTaka(record.course.price, lang)}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Raw JSON Inspector Toggle */}
          <div className="pt-2 border-t border-line dark:border-line-dark">
            <button
              type="button"
              onClick={() => setShowJson((prev) => !prev)}
              className="text-xs font-bold text-accent hover:underline flex items-center gap-1.5"
            >
              <Code className="h-3.5 w-3.5" />
              {showJson
                ? pick('কাঁচা JSON লুকান', 'Hide Raw JSON')
                : pick('কাঁচা JSON ডেটা দেখুন', 'Inspect Raw Database JSON')}
            </button>

            {showJson && (
              <pre className="mt-3 p-3.5 rounded-2xl bg-canvas-dark text-accent font-mono text-[11px] overflow-x-auto max-h-56 select-all border border-line-dark">
                {JSON.stringify(record, null, 2)}
              </pre>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-line dark:border-line-dark bg-canvas/40 dark:bg-surface-elevated/40">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs font-bold">
            {pick('বন্ধ করুন', 'Close')}
          </Button>
        </div>
      </div>
    </div>
  );
}
