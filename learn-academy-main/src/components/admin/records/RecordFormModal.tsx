// ========================================================
// KhanAcademy Frontend - Record Create & Edit Form Modal (2026 Redesign)
// ========================================================

import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Plus, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { useLanguage } from '@/hooks/useLanguage';
import type { EntityConfig } from './recordsConfig';

interface RecordFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: Record<string, any>) => Promise<void>;
  record: any | null;
  config: EntityConfig;
  loading: boolean;
}

export function RecordFormModal({
  isOpen,
  onClose,
  onSubmit,
  record,
  config,
  loading,
}: RecordFormModalProps) {
  const { pick } = useLanguage();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(record);
  const Icon = config.icon;

  useEffect(() => {
    if (record) {
      const initial: Record<string, any> = {};
      config.formFields.forEach((field) => {
        if (record[field.name] !== undefined && record[field.name] !== null) {
          initial[field.name] = record[field.name];
        } else {
          initial[field.name] = field.type === 'boolean' ? false : '';
        }
      });
      setFormData(initial);
    } else {
      const initial: Record<string, any> = {};
      config.formFields.forEach((field) => {
        if (field.type === 'boolean') {
          initial[field.name] = false;
        } else if (field.options && field.options.length > 0) {
          initial[field.name] = field.options[0].value;
        } else {
          initial[field.name] = '';
        }
      });
      setFormData(initial);
    }
    setError(null);
  }, [record, config, isOpen]);

  if (!isOpen) return null;

  const handleChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic required check
    for (const field of config.formFields) {
      if (field.required && !isEditing && (formData[field.name] === '' || formData[field.name] === undefined)) {
        setError(pick(`${field.labelBn} পূরণ করা আবশ্যক।`, `${field.labelEn} is required.`));
        return;
      }
    }

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Operation failed. Please verify inputs.');
    }
  };

  const inputClass =
    'w-full rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated px-3 py-2 text-xs text-ink dark:text-white placeholder:text-ink-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas-dark/60 dark:bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col rounded-3xl bg-surface dark:bg-surface-dark border border-line dark:border-line-dark shadow-lift dark:shadow-lift-dark">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-line dark:border-line-dark bg-canvas/40 dark:bg-surface-elevated/40">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent border border-primary/20 dark:border-accent/30 shadow-sm">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-accent">
                {pick(config.titleBn, config.titleEn)}
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-ink dark:text-white">
                {isEditing
                  ? pick('রেকর্ড সম্পাদনা করুন', 'Edit Record')
                  : pick('নতুন রেকর্ড যুক্ত করুন', 'Add New Record')}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="h-8 w-8 flex items-center justify-center rounded-xl text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white hover:bg-canvas dark:hover:bg-surface-elevated transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl bg-danger-50 dark:bg-danger-950/40 p-3 text-xs text-danger-700 dark:text-danger-300 border border-danger-200 dark:border-danger-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-danger-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {config.formFields.map((field) => {
              const isFullWidth = field.type === 'textarea';
              const val = formData[field.name] ?? '';

              return (
                <div key={field.name} className={isFullWidth ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-ink dark:text-slate-200 mb-1.5">
                    {pick(field.labelBn, field.labelEn)}
                    {field.required && !isEditing && (
                      <span className="text-danger-500 ml-1 font-bold">*</span>
                    )}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={val}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value} className="dark:bg-surface-dark">
                          {pick(opt.labelBn, opt.labelEn)}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      value={val}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      placeholder={field.placeholder}
                      className={inputClass}
                    />
                  ) : field.type === 'boolean' ? (
                    <label className="inline-flex items-center gap-2 cursor-pointer pt-2">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => handleChange(field.name, e.target.checked)}
                        className="h-4 w-4 rounded border-line dark:border-line-dark text-accent focus:ring-accent"
                      />
                      <span className="text-xs font-medium text-ink-muted dark:text-slate-300">
                        {pick('হ্যাঁ / সক্রিয় রাখুন', 'Yes / Enable')}
                      </span>
                    </label>
                  ) : field.type === 'password' ? (
                    <PasswordInput
                      value={val}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      placeholder={field.placeholder || '••••••••'}
                      className={inputClass}
                      required={field.required && !isEditing}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={val}
                      onChange={(e) =>
                        handleChange(
                          field.name,
                          field.type === 'number' ? Number(e.target.value) : e.target.value
                        )
                      }
                      placeholder={field.placeholder}
                      className={inputClass}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-line dark:border-line-dark">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={onClose}
              className="text-xs font-bold"
            >
              {pick('বাতিল', 'Cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading}
              className="text-xs font-bold gap-1.5 shadow-sm"
            >
              {isEditing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {loading
                ? pick('সংরক্ষণ হচ্ছে...', 'Saving...')
                : isEditing
                ? pick('আপডেট সংরক্ষণ করুন', 'Save Changes')
                : pick('রেকর্ড তৈরি করুন', 'Create Record')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
