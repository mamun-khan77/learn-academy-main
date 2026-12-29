// ========================================================
// KhanAcademy Frontend - Unified API Client Service
// ========================================================

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  errors?: Array<{ field?: string; message: string }>;
}

export const AUTH_TOKEN_KEY = 'khan_access_token';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN' | 'INSTRUCTOR';
  status: string;
  profileImage?: string | null;
  emailVerified?: boolean;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  expiresIn?: string;
}

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

export async function silentRefreshToken(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json.success && json.data?.accessToken) {
      const newToken = json.data.accessToken;
      if (typeof window !== 'undefined') {
        localStorage.setItem(AUTH_TOKEN_KEY, newToken);
      }
      return newToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  const token = typeof window !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
    credentials: 'include', // Support HttpOnly refresh cookies
  });

  if (!response.ok) {
    // If unauthorized, attempt silent token refresh once
    if (
      response.status === 401 &&
      !endpoint.includes('/auth/login') &&
      !endpoint.includes('/auth/admin-login') &&
      !endpoint.includes('/auth/refresh')
    ) {
      if (!isRefreshing) {
        isRefreshing = true;
        const newToken = await silentRefreshToken();
        isRefreshing = false;

        if (newToken) {
          onRefreshed(newToken);
          return fetchApi<T>(endpoint, {
            ...options,
            headers: {
              ...options.headers,
              Authorization: `Bearer ${newToken}`,
            },
          });
        } else {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(AUTH_TOKEN_KEY);
          }
        }
      } else {
        return new Promise<T>((resolve, reject) => {
          subscribeTokenRefresh((newToken) => {
            fetchApi<T>(endpoint, {
              ...options,
              headers: {
                ...options.headers,
                Authorization: `Bearer ${newToken}`,
              },
            })
              .then(resolve)
              .catch(reject);
          });
        });
      }
    }

    const errorJson: ApiResponse<unknown> = await response.json().catch(() => ({
      success: false,
      message: `HTTP ${response.status}: ${response.statusText}`,
    }));
    throw new Error(errorJson.message || 'Network response error');
  }

  const json: ApiResponse<T> = await response.json();
  return json.data;
}

// --------------------------------------------------------
// Authentication API Client Helpers
// --------------------------------------------------------
export async function loginApi(credentials: { email: string; password: string }): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function adminLoginApi(credentials: { email: string; password: string }): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/auth/admin-login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function registerApi(payload: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getMeApi(): Promise<AuthUser> {
  return fetchApi<AuthUser>('/auth/me');
}

export async function logoutApi(): Promise<{ message: string }> {
  try {
    return await fetchApi<{ message: string }>('/auth/logout', { method: 'POST' });
  } finally {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }
}

// --------------------------------------------------------
// Enrollment API Client Helpers
// --------------------------------------------------------
export interface EnrolledCourseItem {
  id: string;
  courseId: string;
  batchId: string | null;
  enrollmentDate: string;
  enrollmentStatus: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'COMPLETED';
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  progress: number;
  certificateIssued: boolean;
  completedLessonsCount: number;
  totalLessons: number;
  course: {
    id: string;
    title: string;
    titleBn?: string | null;
    slug: string;
    subtitle?: string | null;
    thumbnail?: string | null;
    courseType: string;
    difficulty: string;
    duration: number;
    totalLessons: number;
    instructor?: {
      id: string;
      name: string;
      nameBn?: string | null;
      profileImage?: string | null;
      designation: string;
    } | null;
  };
  batch?: {
    id: string;
    batchNumber: number;
    batchName?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    classSchedule?: string | null;
    classTime?: string | null;
    status: string;
  } | null;
}

export async function enrollInCourseApi(courseId: string, batchId?: string) {
  return fetchApi<{ enrollment: any; isFree: boolean; message: string }>('/enrollments', {
    method: 'POST',
    body: JSON.stringify({ courseId, batchId }),
  });
}

export async function getMyCoursesApi(status?: string) {
  const query = status ? `?enrollmentStatus=${encodeURIComponent(status)}` : '';
  return fetchApi<EnrolledCourseItem[]>(`/enrollments/my-courses${query}`);
}

export async function getEnrollmentDetailsApi(enrollmentId: string) {
  return fetchApi<any>(`/enrollments/${enrollmentId}`);
}

export async function markLessonCompleteApi(enrollmentId: string, lessonId: string, isCompleted = true) {
  return fetchApi<{
    enrollmentId: string;
    lessonId: string;
    isCompleted: boolean;
    progress: number;
    completedLessons: number;
    totalLessons: number;
    isFinished: boolean;
    message: string;
  }>(`/enrollments/${enrollmentId}/lessons/${lessonId}/complete`, {
    method: 'POST',
    body: JSON.stringify({ isCompleted }),
  });
}

// --------------------------------------------------------
// Admin Overview & Analytics Types & Client
// --------------------------------------------------------
export interface AdminKpiMetrics {
  totalStudents: number;
  totalInstructors: number;
  totalCourses: number;
  totalEnrollments: number;
  activeEnrollments: number;
  totalPayments: number;
  pendingPayments: number;
  completedPaymentAmount: number;
}

export interface MonthlyRevenueItem {
  year: number;
  month: number;
  monthKey: string;
  labelEn: string;
  labelBn: string;
  revenue: number;
  transactionsCount: number;
}

export interface CourseWiseEnrollmentItem {
  id: string;
  title: string;
  titleBn?: string | null;
  slug: string;
  price: number;
  totalEnrollments: number;
}

export interface RecentEnrollmentItem {
  id: string;
  enrollmentStatus: string;
  paymentStatus: string;
  progress: number;
  createdAt: string;
  enrollmentDate: string;
  student: {
    id: string;
    fullName: string;
    email: string;
    profileImage?: string | null;
  };
  course: {
    id: string;
    title: string;
    titleBn?: string | null;
    slug: string;
    price: number;
  };
  batch?: {
    id: string;
    batchNumber: number;
    batchName?: string | null;
  } | null;
}

export interface RecentPaymentItem {
  id: string;
  transactionId: string;
  gatewayTransactionId?: string | null;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  paidAt?: string | null;
  student: {
    id: string;
    fullName: string;
    email: string;
  };
  course: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface RecentRegistrationItem {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  status: string;
  createdAt: string;
}

export interface AdminOverviewData {
  kpis: AdminKpiMetrics;
  charts: {
    monthlyRevenue: MonthlyRevenueItem[];
    courseWiseEnrollments: CourseWiseEnrollmentItem[];
  };
  recent: {
    enrollments: RecentEnrollmentItem[];
    payments: RecentPaymentItem[];
    registrations: RecentRegistrationItem[];
  };
}

export async function getAdminOverviewApi(limit = 5): Promise<AdminOverviewData> {
  return fetchApi<AdminOverviewData>(`/admin/overview?limit=${encodeURIComponent(limit)}`);
}

// --------------------------------------------------------
// Admin Users & RBAC API Client Helpers
// --------------------------------------------------------
export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  profileImage?: string | null;
  role: string;
  status: string;
  emailVerified: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    enrollments: number;
    payments: number;
  };
}

export interface AdminUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
  includeDeleted?: boolean;
}

export async function getAdminUsersApi(query: AdminUsersQuery = {}) {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.search) params.set('search', query.search);
  if (query.role) params.set('role', query.role);
  if (query.status) params.set('status', query.status);
  if (query.includeDeleted) params.set('includeDeleted', 'true');

  const queryString = params.toString() ? `?${params.toString()}` : '';
  return fetchApi<AdminUserItem[]>(`/admin/users${queryString}`);
}

export async function getAdminUserByIdApi(id: string) {
  return fetchApi<AdminUserItem>(`/admin/users/${id}`);
}

export async function updateAdminUserStatusApi(id: string, status: string) {
  return fetchApi<AdminUserItem>(`/admin/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function updateAdminUserRoleApi(id: string, role: string) {
  return fetchApi<AdminUserItem>(`/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export async function deleteAdminUserApi(id: string) {
  return fetchApi<AdminUserItem>(`/admin/users/${id}`, {
    method: 'DELETE',
  });
}

export async function restoreAdminUserApi(id: string) {
  return fetchApi<AdminUserItem>(`/admin/users/${id}/restore`, {
    method: 'POST',
  });
}

// --------------------------------------------------------
// Dynamic Site Settings (CMS) API Client Helpers
// --------------------------------------------------------
export interface SiteSettingItem {
  id: string;
  key: string;
  value: any;
  group: string;
  createdAt: string;
  updatedAt: string;
}

export async function getAdminSettingsApi(group?: string) {
  const query = group ? `?group=${encodeURIComponent(group)}` : '';
  return fetchApi<SiteSettingItem[]>(`/admin/settings${query}`);
}

export async function getAdminSettingByKeyApi(key: string) {
  return fetchApi<SiteSettingItem>(`/admin/settings/${encodeURIComponent(key)}`);
}

export async function updateAdminSettingApi(key: string, value: any, group?: string) {
  return fetchApi<SiteSettingItem>(`/admin/settings/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: JSON.stringify({ value, group }),
  });
}

// --------------------------------------------------------
// Administrative Audit Trail API Client Helpers
// --------------------------------------------------------
export interface AuditLogItem {
  id: string;
  userId?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  } | null;
}

export interface AuditLogQuery {
  page?: number;
  limit?: number;
  action?: string;
  entity?: string;
  userId?: string;
  search?: string;
}

export async function getAdminAuditLogsApi(query: AuditLogQuery = {}) {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.action) params.set('action', query.action);
  if (query.entity) params.set('entity', query.entity);
  if (query.userId) params.set('userId', query.userId);
  if (query.search) params.set('search', query.search);

  const queryString = params.toString() ? `?${params.toString()}` : '';
  return fetchApi<AuditLogItem[]>(`/admin/audit-logs${queryString}`);
}


