import type { ComponentType } from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  CreditCard,
  Database,
  FolderTree,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  MessageSquareQuote,
  Settings,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';

export interface AdminNavSection {
  titleBn: string;
  titleEn: string;
  items: AdminNavItem[];
}

export interface AdminNavItem {
  id: string;
  path: string;
  labelBn: string;
  labelEn: string;
  icon: ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
  badge?: string;
}

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    titleBn: 'মূল ড্যাশবোর্ড',
    titleEn: 'MAIN DASHBOARD',
    items: [
      {
        id: 'overview',
        path: '/admin',
        labelBn: 'ওভারভিউ',
        labelEn: 'Overview',
        icon: LayoutDashboard,
      },
      {
        id: 'records',
        path: '/admin/records',
        labelBn: 'ডেটা রেকর্ড সেন্টার',
        labelEn: 'Data Records',
        icon: Database,
        badge: 'LIVE',
      },
    ],
  },
  {
    titleBn: 'একাডেমিক ব্যবস্থাপনা',
    titleEn: 'ACADEMIC MANAGEMENT',
    items: [
      {
        id: 'students',
        path: '/admin/students',
        labelBn: 'শিক্ষার্থী',
        labelEn: 'Students',
        icon: GraduationCap,
      },
      {
        id: 'courses',
        path: '/admin/courses',
        labelBn: 'কোর্সসমূহ',
        labelEn: 'Courses',
        icon: BookOpen,
      },
      {
        id: 'categories',
        path: '/admin/categories',
        labelBn: 'ক্যাটাগরি',
        labelEn: 'Categories',
        icon: FolderTree,
      },
      {
        id: 'batches',
        path: '/admin/batches',
        labelBn: 'ব্যাচ ব্যবস্থাপনা',
        labelEn: 'Batches',
        icon: Layers,
      },
      {
        id: 'enrollments',
        path: '/admin/enrollments',
        labelBn: 'এনরোলমেন্টস',
        labelEn: 'Enrollments',
        icon: UserCheck,
      },
      {
        id: 'instructors',
        path: '/admin/instructors',
        labelBn: 'প্রশিক্ষকবৃন্দ',
        labelEn: 'Instructors',
        icon: Users,
      },
      {
        id: 'workshops',
        path: '/admin/workshops',
        labelBn: 'ওয়ার্কশপ',
        labelEn: 'Workshops',
        icon: Video,
      },
    ],
  },
  {
    titleBn: 'অর্থ ও বাণিজ্য',
    titleEn: 'FINANCE & SALES',
    items: [
      {
        id: 'payments',
        path: '/admin/payments',
        labelBn: 'পেমেন্ট ট্রানজেকশন',
        labelEn: 'Payments',
        icon: CreditCard,
      },
      {
        id: 'leads',
        path: '/admin/leads',
        labelBn: 'কর্পোরেট লিড',
        labelEn: 'Corporate Leads',
        icon: Briefcase,
      },
    ],
  },
  {
    titleBn: 'ওয়েবসাইট ও রিপোর্ট',
    titleEn: 'CONTENT & SYSTEM',
    items: [
      {
        id: 'testimonials',
        path: '/admin/testimonials',
        labelBn: 'রিভিউ ও ফিডব্যাক',
        labelEn: 'Testimonials',
        icon: MessageSquareQuote,
      },
      {
        id: 'content',
        path: '/admin/content',
        labelBn: 'ওয়েবসাইট কনটেন্ট (CMS)',
        labelEn: 'Website Content',
        icon: Globe,
      },
      {
        id: 'reports',
        path: '/admin/reports',
        labelBn: 'রিপোর্ট ও অ্যানালিটিক্স',
        labelEn: 'Reports & Analytics',
        icon: BarChart3,
      },
      {
        id: 'settings',
        path: '/admin/settings',
        labelBn: 'সিস্টেম সেটিংস',
        labelEn: 'System Settings',
        icon: Settings,
        superAdminOnly: true,
        badge: 'SUPER',
      },
    ],
  },
];

