// ========================================================
// KhanAcademy Frontend - Data Records Management API Client
// ========================================================

import { AUTH_TOKEN_KEY, silentRefreshToken } from './api';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export interface DatabaseStatsResponse {
  overview: {
    totalRecords: number;
    totalAuditLogs: number;
    generatedAt: string;
  };
  models: {
    users: { total: number; students: number };
    instructors: { total: number };
    courses: { total: number };
    batches: { total: number };
    enrollments: { total: number };
    payments: { total: number };
    workshops: { total: number };
    testimonials: { total: number };
    leads: { total: number };
    categories: { total: number };
    [key: string]: { total: number; [k: string]: any };
  };
}

export interface RecordsListResponse<T = any> {
  records: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RecordQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  includeDeleted?: boolean;
  role?: string;
  courseId?: string;
  categoryId?: string;
  instructorId?: string;
}

async function requestJson<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  let token = typeof window !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  let authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  let response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
    credentials: 'include',
  });

  if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
    const newToken = await silentRefreshToken();
    if (newToken) {
      response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${newToken}`,
          ...options.headers,
        },
        credentials: 'include',
      });
    } else {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    }
  }

  const json = await response.json().catch(() => ({
    success: false,
    message: `HTTP ${response.status}: ${response.statusText}`,
  }));

  if (!response.ok || json.success === false) {
    throw new Error(json.message || 'Data operation failed');
  }

  // Handle case where pagination is at top-level
  if (json.pagination) {
    return {
      records: json.data,
      pagination: json.pagination,
    } as unknown as T;
  }

  return json.data;
}

export async function getDatabaseStatsApi(): Promise<DatabaseStatsResponse> {
  return requestJson<DatabaseStatsResponse>('/admin/records/stats');
}

export async function getRecordsApi<T = any>(
  entity: string,
  query: RecordQueryParams = {}
): Promise<RecordsListResponse<T>> {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.sortBy) params.set('sortBy', query.sortBy);
  if (query.sortOrder) params.set('sortOrder', query.sortOrder);
  if (query.includeDeleted !== undefined) params.set('includeDeleted', String(query.includeDeleted));
  if (query.role) params.set('role', query.role);
  if (query.courseId) params.set('courseId', query.courseId);
  if (query.categoryId) params.set('categoryId', query.categoryId);
  if (query.instructorId) params.set('instructorId', query.instructorId);

  const qs = params.toString() ? `?${params.toString()}` : '';
  return requestJson<RecordsListResponse<T>>(`/admin/records/${entity}${qs}`);
}

export async function getRecordByIdApi<T = any>(entity: string, id: string): Promise<T> {
  return requestJson<T>(`/admin/records/${entity}/${id}`);
}

export async function createRecordApi<T = any>(entity: string, body: any): Promise<T> {
  return requestJson<T>(`/admin/records/${entity}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateRecordApi<T = any>(entity: string, id: string, body: any): Promise<T> {
  return requestJson<T>(`/admin/records/${entity}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function deleteRecordApi(
  entity: string,
  id: string
): Promise<{ success: boolean; message: string }> {
  return requestJson<{ success: boolean; message: string }>(`/admin/records/${entity}/${id}`, {
    method: 'DELETE',
  });
}

export async function restoreRecordApi<T = any>(entity: string, id: string): Promise<T> {
  return requestJson<T>(`/admin/records/${entity}/${id}/restore`, {
    method: 'POST',
  });
}

export async function downloadRecordsCsvApi(
  entity: string,
  query: RecordQueryParams = {}
): Promise<void> {
  const token = typeof window !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.sortBy) params.set('sortBy', query.sortBy);
  if (query.sortOrder) params.set('sortOrder', query.sortOrder);
  if (query.includeDeleted !== undefined) params.set('includeDeleted', String(query.includeDeleted));

  const qs = params.toString() ? `?${params.toString()}` : '';
  const url = `${API_BASE}/admin/records/${entity}/export${qs}`;

  const res = await fetch(url, {
    headers: { ...authHeaders },
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error('Failed to export CSV file');
  }

  const blob = await res.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = `${entity}_export_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(downloadUrl);
  a.remove();
}

