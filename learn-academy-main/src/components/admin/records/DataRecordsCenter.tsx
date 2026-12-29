// ========================================================
// KhanAcademy Frontend - Data Records & Management Center
// Professional PostgreSQL-Powered Administration Engine (2026 Redesign)
// ========================================================

import { useEffect, useState, useTransition } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Database,
  Edit2,
  Eye,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { RecordDetailModal } from './RecordDetailModal';
import { RecordFormModal } from './RecordFormModal';
import {
  ENTITY_CONFIGS,
  type EntityConfig,
} from './recordsConfig';
import {
  getDatabaseStatsApi,
  getRecordsApi,
  createRecordApi,
  updateRecordApi,
  deleteRecordApi,
  restoreRecordApi,
  downloadRecordsCsvApi,
  type DatabaseStatsResponse,
  type RecordsListResponse,
} from '@/lib/adminRecords';
import { useLanguage } from '@/hooks/useLanguage';
import { formatTaka } from '@/lib/format';

interface DataRecordsCenterProps {
  initialEntity?: string;
  showModuleSelector?: boolean;
  titleOverrideBn?: string;
  titleOverrideEn?: string;
}

export function DataRecordsCenter({
  initialEntity = 'users',
  showModuleSelector = true,
  titleOverrideBn,
  titleOverrideEn,
}: DataRecordsCenterProps) {
  const { lang, pick } = useLanguage();
  const [, startTransition] = useTransition();

  // State
  const [activeEntity, setActiveEntity] = useState<string>(initialEntity);
  const [stats, setStats] = useState<DatabaseStatsResponse | null>(null);
  const [dataResult, setDataResult] = useState<RecordsListResponse>({
    records: [],
    pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [statsLoading, setStatsLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Filters & Query
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [includeDeleted, setIncludeDeleted] = useState<boolean>(false);

  // Modals & Feedback
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [formRecord, setFormRecord] = useState<any | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [recordToDelete, setRecordToDelete] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentConfig: EntityConfig = ENTITY_CONFIGS[activeEntity] || ENTITY_CONFIGS.users;

  // Sync initialEntity if changed via props
  useEffect(() => {
    if (initialEntity && ENTITY_CONFIGS[initialEntity]) {
      setActiveEntity(initialEntity);
      setPage(1);
      setSearch('');
      setStatusFilter('');
    }
  }, [initialEntity]);

  // Load database stats
  const loadStats = async () => {
    try {
      setStatsLoading(true);
      const res = await getDatabaseStatsApi();
      setStats(res);
    } catch (err: any) {
      console.error('[DataRecordsCenter] Failed to load stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  // Load active entity records
  const loadRecords = async () => {
    try {
      setLoading(true);
      const res = await getRecordsApi(activeEntity, {
        page,
        limit,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        sortOrder,
        includeDeleted,
      });
      setDataResult(res);
    } catch (err: any) {
      console.error('[DataRecordsCenter] Failed to load records:', err);
      showToast(err.message || 'Failed to fetch records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showModuleSelector) {
      loadStats();
    }
  }, [showModuleSelector]);

  useEffect(() => {
    loadRecords();
  }, [activeEntity, page, limit, statusFilter, sortOrder, includeDeleted]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadRecords();
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleEntityChange = (entityKey: string) => {
    startTransition(() => {
      setActiveEntity(entityKey);
      setPage(1);
      setSearch('');
      setStatusFilter('');
    });
  };

  const handleOpenDetail = (rec: any) => {
    setSelectedRecord(rec);
    setDetailModalOpen(true);
  };

  const handleOpenCreate = () => {
    setFormRecord(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (rec: any) => {
    setFormRecord(rec);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload: any) => {
    try {
      setActionLoading(true);
      if (formRecord?.id) {
        await updateRecordApi(activeEntity, formRecord.id, payload);
        showToast(pick('রেকর্ড সফলভাবে আপডেট করা হয়েছে।', 'Record updated successfully.'));
      } else {
        await createRecordApi(activeEntity, payload);
        showToast(pick('নতুন রেকর্ড সফলভাবে তৈরি হয়েছে।', 'Record created successfully.'));
      }
      setFormModalOpen(false);
      loadRecords();
      if (showModuleSelector) loadStats();
    } catch (err: any) {
      showToast(err.message || 'Operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!recordToDelete?.id) return;
    try {
      setActionLoading(true);
      await deleteRecordApi(activeEntity, recordToDelete.id);
      showToast(
        currentConfig.hasSoftDelete
          ? pick('রেকর্ড সফলভাবে সংরক্ষণাগারে পাঠানো হয়েছে (Soft Deleted)।', 'Record archived successfully.')
          : pick('রেকর্ড সফলভাবে মুছে ফেলা হয়েছে।', 'Record deleted successfully.')
      );
      setDeleteConfirmOpen(false);
      setRecordToDelete(null);
      loadRecords();
      if (showModuleSelector) loadStats();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete record');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      setActionLoading(true);
      await restoreRecordApi(activeEntity, id);
      showToast(pick('রেকর্ড সফলভাবে পুনরুদ্ধার করা হয়েছে।', 'Record restored successfully.'));
      loadRecords();
      if (showModuleSelector) loadStats();
    } catch (err: any) {
      showToast(err.message || 'Failed to restore record');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      await downloadRecordsCsvApi(activeEntity, {
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        includeDeleted,
      });
      showToast(pick('CSV ফাইল সফলভাবে ডাউনলোড হয়েছে।', 'CSV file exported successfully.'));
    } catch (err: any) {
      showToast(err.message || 'Export failed');
    }
  };

  const Icon = currentConfig.icon;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 left-4 right-4 sm:left-auto sm:right-6 z-50 flex items-center justify-between gap-2 rounded-2xl bg-canvas-dark text-white dark:bg-surface-elevated dark:text-white px-4 py-3 shadow-2xl text-xs font-bold animate-fade-up border border-line-dark">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
            <span className="break-words">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 shrink-0 hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Global Database Overview Header (Only if showModuleSelector is true) */}
      {showModuleSelector && (
        <div className="card p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
                <Database className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-ink dark:text-white leading-snug">
                    {pick('ডেটা রেকর্ড ও ম্যানেজমেন্ট সেন্টার', 'Data Records & Management Center')}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 border border-accent/30 px-2 py-0.5 text-[10px] font-bold text-accent shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                    PostgreSQL 18 Live
                  </span>
                </div>
                <p className="text-xs text-ink-muted dark:text-slate-400 mt-0.5">
                  {pick(
                    'প্রশাসনিক নিয়ন্ত্রণ কেন্দ্র: সকল অ্যাপ্লিকেশন মডেল পরিদর্শন, রিয়েল-টাইম CRUD ও ডেটা এক্সপোর্ট।',
                    'Production database management center: live table records, deep relationships & CSV exports.'
                  )}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={statsLoading}
              onClick={loadStats}
              className="gap-1.5 text-xs font-bold shrink-0 self-start sm:self-auto"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${statsLoading ? 'animate-spin' : ''}`} />
              {pick('ডাটাবেজ রিফ্রেশ', 'Sync Database')}
            </Button>
          </div>

          {/* Key Database Telemetry Metrics */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 pt-3 border-t border-line dark:border-line-dark">
              <div className="rounded-xl border border-line/60 dark:border-line-dark/60 bg-canvas dark:bg-surface-elevated p-3">
                <span className="text-[11px] text-ink-muted dark:text-slate-400 block font-semibold">
                  {pick('মোট রেকর্ডস', 'Total Records')}
                </span>
                <span className="text-lg font-extrabold text-ink dark:text-white">
                  {stats.overview.totalRecords.toLocaleString()}
                </span>
              </div>
              <div className="rounded-xl border border-line/60 dark:border-line-dark/60 bg-canvas dark:bg-surface-elevated p-3">
                <span className="text-[11px] text-ink-muted dark:text-slate-400 block font-semibold">
                  {pick('শিক্ষার্থী সংখ্যা', 'Registered Students')}
                </span>
                <span className="text-lg font-extrabold text-accent">
                  {stats.models.users?.students ?? 0}
                </span>
              </div>
              <div className="rounded-xl border border-line/60 dark:border-line-dark/60 bg-canvas dark:bg-surface-elevated p-3">
                <span className="text-[11px] text-ink-muted dark:text-slate-400 block font-semibold">
                  {pick('কোর্স ক্যাটালগ', 'Live Courses')}
                </span>
                <span className="text-lg font-extrabold text-ink dark:text-white">
                  {stats.models.courses?.total ?? 0}
                </span>
              </div>
              <div className="rounded-xl border border-line/60 dark:border-line-dark/60 bg-canvas dark:bg-surface-elevated p-3">
                <span className="text-[11px] text-ink-muted dark:text-slate-400 block font-semibold">
                  {pick('পেমেন্ট ট্রানজেকশন', 'Payments')}
                </span>
                <span className="text-lg font-extrabold text-accent">
                  {stats.models.payments?.total ?? 0}
                </span>
              </div>
              <div className="rounded-xl border border-line/60 dark:border-line-dark/60 bg-canvas dark:bg-surface-elevated p-3 col-span-2 sm:col-span-1">
                <span className="text-[11px] text-ink-muted dark:text-slate-400 block font-semibold">
                  {pick('অডিট লগস', 'Audit Trail')}
                </span>
                <span className="text-lg font-extrabold text-accent">
                  {stats.overview.totalAuditLogs}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Module Selector Pill Bar */}
      {showModuleSelector && (
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {Object.values(ENTITY_CONFIGS).map((cfg) => {
            const ModIcon = cfg.icon;
            const isSelected = activeEntity === cfg.key;
            return (
              <button
                key={cfg.key}
                type="button"
                onClick={() => handleEntityChange(cfg.key)}
                className={`flex items-center gap-1.5 sm:gap-2 rounded-xl px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-bold max-w-full transition-all ${
                  isSelected
                    ? 'bg-primary text-white shadow-sm'
                    : 'card border-line dark:border-line-dark text-ink dark:text-slate-200 hover:border-accent hover:text-accent dark:hover:text-accent'
                }`}
              >
                <ModIcon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 ${isSelected ? 'text-white' : 'text-accent'}`} />
                <span className="truncate">{pick(cfg.titleBn, cfg.titleEn)}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Module Header & Action Toolbar */}
      <div className="card p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent border border-primary/20 dark:border-accent/30 shadow-sm">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-ink dark:text-white">
                  {titleOverrideBn && titleOverrideEn
                    ? pick(titleOverrideBn, titleOverrideEn)
                    : pick(currentConfig.titleBn, currentConfig.titleEn)}
                </h3>
                <span className="font-mono text-[10px] rounded-lg bg-canvas dark:bg-surface-elevated border border-line/50 dark:border-line-dark px-2 py-0.5 text-ink-muted dark:text-slate-400">
                  table: {currentConfig.tableName}
                </span>
                {currentConfig.hasSoftDelete && (
                  <span className="text-[10px] font-bold text-primary dark:text-accent rounded-lg bg-primary/10 dark:bg-accent/15 border border-primary/20 dark:border-accent/30 px-2 py-0.5">
                    Soft Delete Protected
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-muted dark:text-slate-400 mt-0.5">
                {pick(currentConfig.descriptionBn, currentConfig.descriptionEn)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              className="gap-1.5 text-xs font-bold"
              title={pick('CSV ফাইল ডাউনলোড করুন', 'Download CSV')}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-accent" />
              <span className="hidden sm:inline">{pick('CSV এক্সপোর্ট', 'Export CSV')}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={loadRecords}
              className="gap-1.5 text-xs font-bold"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{pick('রিফ্রেশ', 'Refresh')}</span>
            </Button>

            {currentConfig.canCreate && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleOpenCreate}
                className="gap-1.5 text-xs font-bold shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                {pick('নতুন যোগ করুন', 'Add New')}
              </Button>
            )}
          </div>
        </div>

        {/* Search, Status & Sorting Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-line dark:border-line-dark">
          {/* Search Box */}
          <div className="sm:col-span-5 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-muted dark:text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pick('অনুসন্ধান করুন...', 'Search records...')}
              className="w-full rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated pl-9 pr-8 py-2 text-xs text-ink dark:text-slate-100 placeholder:text-ink-muted dark:placeholder:text-slate-400 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2.5 text-ink-muted hover:text-ink dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          {currentConfig.statusOptions && currentConfig.statusOptions.length > 0 && (
            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink dark:text-slate-100 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 cursor-pointer"
              >
                <option value="">{pick('সকল স্ট্যাটাস (All Status)', 'All Status')}</option>
                {currentConfig.statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="dark:bg-surface-dark">
                    {pick(opt.labelBn, opt.labelEn)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Sort Order Toggle */}
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
              className="flex w-full items-center justify-between rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated px-3 py-2 text-xs font-bold text-ink dark:text-slate-200 hover:border-accent"
            >
              <span>{sortOrder === 'asc' ? 'Ascending' : 'Descending'}</span>
              <ArrowUpDown className="h-3.5 w-3.5 text-ink-muted" />
            </button>
          </div>

          {/* Soft Delete Switch */}
          {currentConfig.hasSoftDelete && (
            <div className="sm:col-span-2 flex items-center">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-ink-muted dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={includeDeleted}
                  onChange={(e) => setIncludeDeleted(e.target.checked)}
                  className="h-4 w-4 rounded border-line dark:border-line-dark text-accent focus:ring-accent"
                />
                <span>{pick('আর্কাইভ সহ', 'Include Archived')}</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Data Table Container */}
      <div className="card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-canvas dark:bg-surface-elevated text-ink-muted dark:text-slate-400 uppercase tracking-wider font-bold border-b border-line dark:border-line-dark">
              <tr>
                {currentConfig.columns.map((col) => (
                  <th key={col.key} className="py-3 px-4">
                    {pick(col.headerBn, col.headerEn)}
                  </th>
                ))}
                <th className="py-3 px-4 text-right">{pick('অ্যাকশন', 'Actions')}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line dark:divide-line-dark">
              {loading ? (
                // Skeleton Rows
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    {currentConfig.columns.map((col, idx) => (
                      <td key={idx} className="py-3.5 px-4">
                        <div className="h-3.5 bg-slate-200 dark:bg-surface-elevated rounded w-24" />
                      </td>
                    ))}
                    <td className="py-3.5 px-4 text-right">
                      <div className="h-4 bg-slate-200 dark:bg-surface-elevated rounded w-16 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : dataResult.records.length === 0 ? (
                <tr>
                  <td
                    colSpan={currentConfig.columns.length + 1}
                    className="py-12 text-center text-ink-muted dark:text-slate-400"
                  >
                    <Database className="h-8 w-8 mx-auto mb-2 opacity-40 text-accent" />
                    <p className="font-bold text-ink dark:text-white">
                      {pick('কোনো রেকর্ড পাওয়া যায়নি।', 'No records found matching filters.')}
                    </p>
                    <p className="text-[11px] mt-1 text-ink-muted dark:text-slate-400">
                      {pick(
                        'ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন অথবা নতুন রেকর্ড যুক্ত করুন।',
                        'Adjust your search filter or create a new entry.'
                      )}
                    </p>
                  </td>
                </tr>
              ) : (
                dataResult.records.map((rec) => {
                  const isDeleted = Boolean(rec.deletedAt);

                  return (
                    <tr
                      key={rec.id}
                      className={`hover:bg-primary/5 dark:hover:bg-surface-elevated/40 transition ${
                        isDeleted ? 'opacity-60 bg-danger-50/20 dark:bg-danger-950/20' : ''
                      }`}
                    >
                      {currentConfig.columns.map((col) => {
                        const val = rec[col.key];

                        if (col.type === 'badge') {
                          return (
                            <td key={col.key} className="py-3 px-4">
                              <StatusBadge status={String(val)} />
                            </td>
                          );
                        }

                        if (col.type === 'currency' && typeof val === 'number') {
                          return (
                            <td key={col.key} className="py-3 px-4 font-extrabold text-accent">
                              {formatTaka(val, lang)}
                            </td>
                          );
                        }

                        if (col.type === 'date') {
                          return (
                            <td key={col.key} className="py-3 px-4 text-ink-muted dark:text-slate-400">
                              {val ? new Date(val).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US') : '—'}
                            </td>
                          );
                        }

                        return (
                          <td key={col.key} className="py-3 px-4 font-semibold text-ink dark:text-slate-200">
                            {val !== null && val !== undefined ? String(val) : '—'}
                          </td>
                        );
                      })}

                      {/* Action Buttons */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(rec)}
                            title={pick('বিস্তারিত দেখুন', 'View Details')}
                            className="p-1.5 rounded-lg text-ink-muted dark:text-slate-400 hover:text-accent dark:hover:text-accent hover:bg-canvas dark:hover:bg-surface-elevated transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          {currentConfig.canEdit && (
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(rec)}
                              title={pick('সম্পাদনা করুন', 'Edit')}
                              className="p-1.5 rounded-lg text-ink-muted dark:text-slate-400 hover:text-accent dark:hover:text-accent hover:bg-canvas dark:hover:bg-surface-elevated transition"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {isDeleted ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(rec.id)}
                              title={pick('পুনরুদ্ধার করুন', 'Restore')}
                              className="p-1.5 rounded-lg text-accent hover:bg-accent/15 transition"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          ) : currentConfig.canDelete ? (
                            <button
                              type="button"
                              onClick={() => {
                                setRecordToDelete(rec);
                                setDeleteConfirmOpen(true);
                              }}
                              title={pick('আর্কাইভ বা মুছুন', 'Archive / Delete')}
                              className="p-1.5 rounded-lg text-ink-muted hover:text-danger-600 dark:hover:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-950/40 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-line dark:border-line-dark bg-canvas/40 dark:bg-surface-elevated/30 text-xs">
          <div className="text-ink-muted dark:text-slate-400 font-medium">
            {pick('মোট', 'Total')}{' '}
            <strong className="text-ink dark:text-white font-bold">{dataResult.pagination.total}</strong>{' '}
            {pick('রেকর্ডস এর মধ্যে', 'records, showing')}{' '}
            <span>
              {dataResult.records.length > 0
                ? `${(page - 1) * limit + 1} - ${(page - 1) * limit + dataResult.records.length}`
                : '0'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Records per page"
              className="rounded-lg border border-line dark:border-line-dark bg-surface dark:bg-surface-elevated px-2 py-1 text-xs text-ink dark:text-slate-100 font-semibold cursor-pointer"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-xs font-bold px-2.5 py-1"
            >
              {pick('পূর্ববর্তী', 'Previous')}
            </Button>

            <span className="text-ink-muted dark:text-slate-400 px-1 font-bold">
              {page} / {dataResult.pagination.totalPages || 1}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={page >= dataResult.pagination.totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="text-xs font-bold px-2.5 py-1"
            >
              {pick('পরবর্তী', 'Next')}
            </Button>
          </div>
        </div>
      </div>

      {/* Record Detail Modal */}
      <RecordDetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        record={selectedRecord}
        config={currentConfig}
      />

      {/* Record Form Modal */}
      <RecordFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        record={formRecord}
        config={currentConfig}
        loading={actionLoading}
      />

      {/* Delete / Archive Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={actionLoading}
        titleBn={currentConfig.hasSoftDelete ? 'রেকর্ডটি আর্কাইভ করবেন?' : 'রেকর্ডটি মুছবেন?'}
        titleEn={currentConfig.hasSoftDelete ? 'Archive Record?' : 'Delete Record?'}
        messageBn={
          currentConfig.hasSoftDelete
            ? `আপনি কি নিশ্চিত যে '${recordToDelete?.[currentConfig.primaryField] || recordToDelete?.id}' রেকর্ডটি আর্কাইভ করবেন? আর্কাইভ করার পর এটি যেকোনো সময় পুনরায় সক্রিয় করা যাবে।`
            : `আপনি কি নিশ্চিত যে '${recordToDelete?.[currentConfig.primaryField] || recordToDelete?.id}' রেকর্ডটি স্থায়ীভাবে মুছে ফেলতে চান?`
        }
        messageEn={
          currentConfig.hasSoftDelete
            ? `Are you sure you want to archive '${recordToDelete?.[currentConfig.primaryField] || recordToDelete?.id}'? You can restore it anytime.`
            : `Are you sure you want to permanently delete '${recordToDelete?.[currentConfig.primaryField] || recordToDelete?.id}'? This cannot be undone.`
        }
        confirmTextBn={currentConfig.hasSoftDelete ? 'আর্কাইভ নিশ্চিত করুন' : 'মুছে ফেলুন'}
        confirmTextEn={currentConfig.hasSoftDelete ? 'Confirm Archive' : 'Delete'}
        variant={currentConfig.hasSoftDelete ? 'warning' : 'danger'}
      />
    </div>
  );
}
