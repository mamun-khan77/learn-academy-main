import { fetchApi } from '@/lib/api';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { LeadKind } from '@/types/content';

export interface LeadInput {
  kind: LeadKind;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  teamSize?: number;
  message?: string;
  courseId?: string;
  workshopId?: string;
}

export const BD_PHONE_PATTERN = /^(\+?880|0)1[3-9]\d{8}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, '');
}

export function isValidPhone(value: string): boolean {
  return BD_PHONE_PATTERN.test(normalizePhone(value));
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export type LeadSubmissionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function submitLead(input: LeadInput): Promise<LeadSubmissionResult> {
  const normalized = normalizePhone(input.phone);

  // 1. First priority: Try real KhanAcademy PostgreSQL / Express Backend
  try {
    if (input.kind === 'workshop_registration' && input.workshopId) {
      await fetchApi(`/workshops/${input.workshopId}/register`, {
        method: 'POST',
        body: JSON.stringify({
          fullName: input.name.trim(),
          phone: normalized,
          email: input.email?.trim() || undefined,
        }),
      });
      return { ok: true };
    }

    if (input.kind === 'corporate_proposal') {
      await fetchApi('/corporate-leads', {
        method: 'POST',
        body: JSON.stringify({
          name: input.name.trim(),
          phone: normalized,
          email: input.email?.trim() || undefined,
          companyName: input.company?.trim() || undefined,
          teamSize: input.teamSize ?? undefined,
          requirements: input.message?.trim() || undefined,
          courseId: input.courseId ?? undefined,
          workshopId: input.workshopId ?? undefined,
        }),
      });
      return { ok: true };
    }

    if (input.kind === 'course_enroll') {
      await fetchApi('/corporate-leads', {
        method: 'POST',
        body: JSON.stringify({
          name: input.name.trim(),
          phone: normalized,
          email: input.email?.trim() || undefined,
          courseId: input.courseId ?? undefined,
          requirements: `Course Enrollment Request: Course ID ${input.courseId || 'general'}`,
        }),
      });
      return { ok: true };
    }
  } catch (backendError) {
    console.warn('[Leads] Backend API submission encountered an error, falling back to client-resilient mode:', backendError);
    // If backend reports explicit duplicate or validation error, rethrow user-facing message
    if (
      backendError instanceof Error &&
      (backendError.message.includes('already registered') ||
        backendError.message.includes('capacity') ||
        backendError.message.includes('cancelled'))
    ) {
      throw backendError;
    }
  }

  // 2. Fallback to Supabase if configured
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('leads').insert({
      kind: input.kind,
      name: input.name.trim(),
      phone: normalized,
      email: input.email?.trim() || null,
      company: input.company?.trim() || null,
      team_size: input.teamSize ?? null,
      message: input.message?.trim() || null,
      course_id: input.courseId ?? null,
      workshop_id: input.workshopId ?? null,
    });

    if (error) {
      throw new Error(error.message);
    }
    return { ok: true };
  }

  // 3. Fallback: Demo local storage resilience
  try {
    const stored = JSON.parse(localStorage.getItem('demo_leads') || '[]');
    stored.push({ ...input, phone: normalized, created_at: new Date().toISOString() });
    localStorage.setItem('demo_leads', JSON.stringify(stored));
  } catch {
    // ignore localStorage errors
  }
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { ok: true };
}
