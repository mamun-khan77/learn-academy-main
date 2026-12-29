// ========================================================
// KhanAcademy Frontend - Data Records Configuration Catalog
// ========================================================

import type { ComponentType } from 'react';
import {
  BookOpen,
  Briefcase,
  CreditCard,
  FolderTree,
  GraduationCap,
  Layers,
  MessageSquareQuote,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';

export interface EntityColumn {
  key: string;
  headerBn: string;
  headerEn: string;
  sortable?: boolean;
  type?: 'text' | 'badge' | 'currency' | 'date' | 'boolean' | 'count';
  badgeVariants?: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'neutral'>;
}

export interface EntityFormField {
  name: string;
  labelBn: string;
  labelEn: string;
  type: 'text' | 'number' | 'select' | 'textarea' | 'boolean' | 'date' | 'password';
  required?: boolean;
  options?: Array<{ value: string; labelBn: string; labelEn: string }>;
  placeholder?: string;
  helperText?: string;
}

export interface EntityConfig {
  key: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  icon: ComponentType<{ className?: string }>;
  tableName: string;
  primaryField: string;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  hasSoftDelete: boolean;
  statusOptions?: Array<{ value: string; labelBn: string; labelEn: string }>;
  columns: EntityColumn[];
  formFields: EntityFormField[];
}

export const ENTITY_CONFIGS: Record<string, EntityConfig> = {
  users: {
    key: 'users',
    titleBn: 'শিক্ষার্থী ও ইউজার তালিকা',
    titleEn: 'Users & Students',
    descriptionBn: 'সকল নিবন্ধিত শিক্ষার্থী ও প্রশাসনিক একাউন্ট ডেটাবেজ।',
    descriptionEn: 'Manage registered student and administrative user accounts.',
    icon: GraduationCap,
    tableName: 'users',
    primaryField: 'fullName',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: true,
    statusOptions: [
      { value: 'ACTIVE', labelBn: 'সক্রিয় (Active)', labelEn: 'Active' },
      { value: 'INACTIVE', labelBn: 'নিষ্ক্রিয় (Inactive)', labelEn: 'Inactive' },
      { value: 'SUSPENDED', labelBn: 'স্থগিত (Suspended)', labelEn: 'Suspended' },
    ],
    columns: [
      { key: 'fullName', headerBn: 'নাম', headerEn: 'Full Name', sortable: true },
      { key: 'email', headerBn: 'ইমেইল', headerEn: 'Email', sortable: true },
      { key: 'phone', headerBn: 'ফোন নম্বর', headerEn: 'Phone' },
      {
        key: 'role',
        headerBn: 'ভূমিকা (Role)',
        headerEn: 'Role',
        type: 'badge',
        badgeVariants: {
          SUPER_ADMIN: 'danger',
          ADMIN: 'primary',
          INSTRUCTOR: 'warning',
          STUDENT: 'neutral',
          ACCOUNTANT: 'success',
        },
      },
      {
        key: 'status',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: {
          ACTIVE: 'success',
          INACTIVE: 'neutral',
          SUSPENDED: 'danger',
        },
      },
      { key: 'createdAt', headerBn: 'যোগদানের তারিখ', headerEn: 'Joined', type: 'date', sortable: true },
    ],
    formFields: [
      { name: 'fullName', labelBn: 'পূর্ণ নাম', labelEn: 'Full Name', type: 'text', required: true },
      { name: 'email', labelBn: 'ইমেইল এড্রেস', labelEn: 'Email Address', type: 'text', required: true },
      { name: 'phone', labelBn: 'ফোন নম্বর', labelEn: 'Phone Number', type: 'text' },
      { name: 'password', labelBn: 'পাসওয়ার্ড', labelEn: 'Password', type: 'password', required: true },
      {
        name: 'role',
        labelBn: 'ইউজার রোল',
        labelEn: 'User Role',
        type: 'select',
        required: true,
        options: [
          { value: 'STUDENT', labelBn: 'শিক্ষার্থী (Student)', labelEn: 'Student' },
          { value: 'INSTRUCTOR', labelBn: 'প্রশিক্ষক (Instructor)', labelEn: 'Instructor' },
          { value: 'ADMIN', labelBn: 'অ্যাডমিন (Admin)', labelEn: 'Admin' },
          { value: 'ACCOUNTANT', labelBn: 'হিসাবরক্ষক (Accountant)', labelEn: 'Accountant' },
          { value: 'SUPER_ADMIN', labelBn: 'সুপার অ্যাডমিন (Super Admin)', labelEn: 'Super Admin' },
        ],
      },
      {
        name: 'status',
        labelBn: 'অ্যাকাউন্ট স্ট্যাটাস',
        labelEn: 'Account Status',
        type: 'select',
        options: [
          { value: 'ACTIVE', labelBn: 'Active', labelEn: 'Active' },
          { value: 'INACTIVE', labelBn: 'Inactive', labelEn: 'Inactive' },
          { value: 'SUSPENDED', labelBn: 'Suspended', labelEn: 'Suspended' },
        ],
      },
    ],
  },

  instructors: {
    key: 'instructors',
    titleBn: 'প্রশিক্ষক প্রোফাইল',
    titleEn: 'Instructors',
    descriptionBn: 'সকল অভিজ্ঞ মেন্টর ও কোর্স ইন্সট্রাক্টর তথ্য।',
    descriptionEn: 'Manage platform faculty, bios, designations, and assignments.',
    icon: Users,
    tableName: 'instructors',
    primaryField: 'name',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: true,
    columns: [
      { key: 'name', headerBn: 'নাম', headerEn: 'Name', sortable: true },
      { key: 'designation', headerBn: 'পদবী', headerEn: 'Designation' },
      { key: 'experience', headerBn: 'অভিজ্ঞতা', headerEn: 'Experience' },
      {
        key: 'isActive',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { true: 'success', false: 'danger' },
      },
      { key: 'createdAt', headerBn: 'যোগদানের তারিখ', headerEn: 'Created', type: 'date', sortable: true },
    ],
    formFields: [
      { name: 'name', labelBn: 'প্রশিক্ষকের নাম (English)', labelEn: 'Name (English)', type: 'text', required: true },
      { name: 'nameBn', labelBn: 'প্রশিক্ষকের নাম (বাংলা)', labelEn: 'Name (Bangla)', type: 'text' },
      { name: 'designation', labelBn: 'পদবী (English)', labelEn: 'Designation (English)', type: 'text', required: true },
      { name: 'designationBn', labelBn: 'পদবী (বাংলা)', labelEn: 'Designation (Bangla)', type: 'text' },
      { name: 'biography', labelBn: 'বায়োগ্রাফি', labelEn: 'Biography', type: 'textarea', required: true },
      { name: 'experience', labelBn: 'অভিজ্ঞতার বিবরণ', labelEn: 'Experience', type: 'text' },
      { name: 'profileImage', labelBn: 'ছবির লিংক (URL)', labelEn: 'Profile Image URL', type: 'text' },
      { name: 'isActive', labelBn: 'সক্রিয় স্ট্যাটাস', labelEn: 'Is Active', type: 'boolean' },
    ],
  },

  courses: {
    key: 'courses',
    titleBn: 'কোর্স ক্যাটালগ',
    titleEn: 'Course Catalog',
    descriptionBn: 'সকল লাইভ ও রেকর্ডেড কোর্সের সম্পূর্ণ তালিকা ও মূল্য।',
    descriptionEn: 'Curriculum, pricing, duration, and publishing controls.',
    icon: BookOpen,
    tableName: 'courses',
    primaryField: 'title',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: true,
    statusOptions: [
      { value: 'PUBLISHED', labelBn: 'প্রকাশিত (Published)', labelEn: 'Published' },
      { value: 'UPCOMING', labelBn: 'আসন্ন (Upcoming)', labelEn: 'Upcoming' },
      { value: 'DRAFT', labelBn: 'খসড়া (Draft)', labelEn: 'Draft' },
      { value: 'COMPLETED', labelBn: 'সমাপ্ত (Completed)', labelEn: 'Completed' },
    ],
    columns: [
      { key: 'title', headerBn: 'কোর্স শিরোনাম', headerEn: 'Title', sortable: true },
      {
        key: 'courseType',
        headerBn: 'টাইপ',
        headerEn: 'Type',
        type: 'badge',
        badgeVariants: { LIVE: 'primary', RECORDED: 'neutral', FREE: 'success', CRASH_COURSE: 'warning' },
      },
      { key: 'price', headerBn: 'মূল্য', headerEn: 'Price', type: 'currency', sortable: true },
      { key: 'enrolledCount', headerBn: 'শিক্ষার্থী', headerEn: 'Enrolled', sortable: true },
      {
        key: 'status',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { PUBLISHED: 'success', UPCOMING: 'primary', DRAFT: 'neutral', CANCELLED: 'danger' },
      },
      { key: 'createdAt', headerBn: 'তারিখ', headerEn: 'Created', type: 'date', sortable: true },
    ],
    formFields: [
      { name: 'title', labelBn: 'কোর্সের শিরোনাম (English)', labelEn: 'Course Title', type: 'text', required: true },
      { name: 'titleBn', labelBn: 'কোর্সের শিরোনাম (বাংলা)', labelEn: 'Course Title (Bangla)', type: 'text' },
      { name: 'description', labelBn: 'কোর্সের বিবরণ', labelEn: 'Description', type: 'textarea', required: true },
      {
        name: 'courseType',
        labelBn: 'কোর্সের ধরন',
        labelEn: 'Course Type',
        type: 'select',
        options: [
          { value: 'LIVE', labelBn: 'লাইভ ক্লাস', labelEn: 'Live Class' },
          { value: 'RECORDED', labelBn: 'রেকর্ডেড ভিডিও', labelEn: 'Recorded' },
          { value: 'CRASH_COURSE', labelBn: 'ক্র্যাশ কোর্স', labelEn: 'Crash Course' },
          { value: 'FREE', labelBn: 'ফ্রি কোর্স', labelEn: 'Free Course' },
        ],
      },
      { name: 'price', labelBn: 'নিয়মিত মূল্য (৳)', labelEn: 'Regular Price (BDT)', type: 'number', required: true },
      { name: 'discountPrice', labelBn: 'ডিসকাউন্ট মূল্য (৳)', labelEn: 'Discount Price (BDT)', type: 'number' },
      {
        name: 'status',
        labelBn: 'পাবলিশিং স্ট্যাটাস',
        labelEn: 'Status',
        type: 'select',
        options: [
          { value: 'PUBLISHED', labelBn: 'Published', labelEn: 'Published' },
          { value: 'UPCOMING', labelBn: 'Upcoming', labelEn: 'Upcoming' },
          { value: 'DRAFT', labelBn: 'Draft', labelEn: 'Draft' },
        ],
      },
    ],
  },

  batches: {
    key: 'batches',
    titleBn: 'ব্যাচ ব্যবস্থাপনা',
    titleEn: 'Course Batches',
    descriptionBn: 'লাইভ ক্লাসের ব্যাচ সময়সূচি ও আসন বণ্টন।',
    descriptionEn: 'Manage batch schedules, seat capacity, and start dates.',
    icon: Layers,
    tableName: 'batches',
    primaryField: 'batchName',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: false,
    statusOptions: [
      { value: 'UPCOMING', labelBn: 'আসন্ন (Upcoming)', labelEn: 'Upcoming' },
      { value: 'ONGOING', labelBn: 'চলমান (Ongoing)', labelEn: 'Ongoing' },
      { value: 'COMPLETED', labelBn: 'সমাপ্ত (Completed)', labelEn: 'Completed' },
    ],
    columns: [
      { key: 'batchNumber', headerBn: 'ব্যাচ নং', headerEn: 'Batch #', sortable: true },
      { key: 'batchName', headerBn: 'ব্যাচ নাম', headerEn: 'Batch Name' },
      { key: 'classSchedule', headerBn: 'ক্লাসের দিন', headerEn: 'Days' },
      { key: 'classTime', headerBn: 'সময়', headerEn: 'Time' },
      { key: 'totalSeats', headerBn: 'মোট আসন', headerEn: 'Total Seats' },
      {
        key: 'status',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { UPCOMING: 'primary', ONGOING: 'success', COMPLETED: 'neutral', CANCELLED: 'danger' },
      },
    ],
    formFields: [
      { name: 'courseId', labelBn: 'কোর্স আইডি (UUID)', labelEn: 'Course ID', type: 'text', required: true },
      { name: 'batchNumber', labelBn: 'ব্যাচ নম্বর', labelEn: 'Batch Number', type: 'number', required: true },
      { name: 'batchName', labelBn: 'ব্যাচ নাম', labelEn: 'Batch Name', type: 'text' },
      { name: 'classSchedule', labelBn: 'ক্লাস সিডিউল (যেমন: রবি, মঙ্গল, বৃহস্পতি)', labelEn: 'Class Schedule', type: 'text' },
      { name: 'classTime', labelBn: 'ক্লাসের সময় (যেমন: রাত ৮:০০)', labelEn: 'Class Time', type: 'text' },
      { name: 'totalSeats', labelBn: 'সর্বমোট আসন', labelEn: 'Total Seats', type: 'number', required: true },
      {
        name: 'status',
        labelBn: 'ব্যাচ স্ট্যাটাস',
        labelEn: 'Batch Status',
        type: 'select',
        options: [
          { value: 'UPCOMING', labelBn: 'Upcoming', labelEn: 'Upcoming' },
          { value: 'ONGOING', labelBn: 'Ongoing', labelEn: 'Ongoing' },
          { value: 'COMPLETED', labelBn: 'Completed', labelEn: 'Completed' },
        ],
      },
    ],
  },

  enrollments: {
    key: 'enrollments',
    titleBn: 'এনরোলমেন্ট খতিয়ান',
    titleEn: 'Enrollments',
    descriptionBn: 'শিক্ষার্থীদের কোর্স এনরোলমেন্ট ও প্রগ্রেস ট্র্যাকিং।',
    descriptionEn: 'Monitor student course enrollments, batch assignments, and progress.',
    icon: UserCheck,
    tableName: 'enrollments',
    primaryField: 'id',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: false,
    statusOptions: [
      { value: 'ACTIVE', labelBn: 'সক্রিয় (Active)', labelEn: 'Active' },
      { value: 'PENDING', labelBn: 'অপেক্ষমাণ (Pending)', labelEn: 'Pending' },
      { value: 'COMPLETED', labelBn: 'সম্পূর্ণ (Completed)', labelEn: 'Completed' },
      { value: 'CANCELLED', labelBn: 'বাতিল (Cancelled)', labelEn: 'Cancelled' },
    ],
    columns: [
      { key: 'id', headerBn: 'এনরোলমেন্ট আইডি', headerEn: 'ID' },
      {
        key: 'enrollmentStatus',
        headerBn: 'এনরোলমেন্ট স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { ACTIVE: 'success', PENDING: 'warning', COMPLETED: 'primary', CANCELLED: 'danger' },
      },
      {
        key: 'paymentStatus',
        headerBn: 'পেমেন্ট স্ট্যাটাস',
        headerEn: 'Payment',
        type: 'badge',
        badgeVariants: { COMPLETED: 'success', PENDING: 'warning', FAILED: 'danger' },
      },
      { key: 'progress', headerBn: 'প্রগ্রেস (%)', headerEn: 'Progress', sortable: true },
      { key: 'enrollmentDate', headerBn: 'তারিখ', headerEn: 'Date', type: 'date', sortable: true },
    ],
    formFields: [
      { name: 'studentId', labelBn: 'শিক্ষার্থী ইউজার আইডি (UUID)', labelEn: 'Student User ID', type: 'text', required: true },
      { name: 'courseId', labelBn: 'কোর্স আইডি (UUID)', labelEn: 'Course ID', type: 'text', required: true },
      { name: 'batchId', labelBn: 'ব্যাচ আইডি (ঐচ্ছিক)', labelEn: 'Batch ID (Optional)', type: 'text' },
      {
        name: 'enrollmentStatus',
        labelBn: 'এনরোলমেন্ট স্ট্যাটাস',
        labelEn: 'Enrollment Status',
        type: 'select',
        options: [
          { value: 'ACTIVE', labelBn: 'Active', labelEn: 'Active' },
          { value: 'PENDING', labelBn: 'Pending', labelEn: 'Pending' },
          { value: 'COMPLETED', labelBn: 'Completed', labelEn: 'Completed' },
        ],
      },
    ],
  },

  payments: {
    key: 'payments',
    titleBn: 'পেমেন্ট ও রাজস্ব খতিয়ান',
    titleEn: 'Payments & Revenue',
    descriptionBn: 'SSLCommerz, bKash, Nagad এবং ব্যাংক ডিপোজিট রেকর্ড অডিট।',
    descriptionEn: 'Financial records and gateway transaction audit logs.',
    icon: CreditCard,
    tableName: 'payments',
    primaryField: 'transactionId',
    canCreate: false, // Payments come via secure gateways
    canEdit: true,
    canDelete: false, // Immutable financial records
    hasSoftDelete: false,
    statusOptions: [
      { value: 'COMPLETED', labelBn: 'সম্পন্ন (Completed)', labelEn: 'Completed' },
      { value: 'PENDING', labelBn: 'পেন্ডিং (Pending)', labelEn: 'Pending' },
      { value: 'FAILED', labelBn: 'ব্যর্থ (Failed)', labelEn: 'Failed' },
      { value: 'REFUNDED', labelBn: 'রিফান্ড (Refunded)', labelEn: 'Refunded' },
    ],
    columns: [
      { key: 'transactionId', headerBn: 'ট্রানজেকশন আইডি', headerEn: 'Transaction ID', sortable: true },
      { key: 'amount', headerBn: 'পরিমাণ (৳)', headerEn: 'Amount', type: 'currency', sortable: true },
      {
        key: 'paymentMethod',
        headerBn: 'পদ্ধতি',
        headerEn: 'Method',
        type: 'badge',
        badgeVariants: { SSLCOMMERZ: 'primary', BKASH: 'danger', NAGAD: 'warning', BANK_TRANSFER: 'neutral' },
      },
      {
        key: 'paymentStatus',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { COMPLETED: 'success', PENDING: 'warning', FAILED: 'danger', REFUNDED: 'neutral' },
      },
      { key: 'createdAt', headerBn: 'তারিখ ও সময়', headerEn: 'Date', type: 'date', sortable: true },
    ],
    formFields: [
      { name: 'adminNotes', labelBn: 'অ্যাডমিন নোটস ও অডিট পর্যবেক্ষণ', labelEn: 'Admin Notes', type: 'textarea' },
      { name: 'bankName', labelBn: 'ব্যাংকের নাম (যদি প্রযোজ্য)', labelEn: 'Bank Name', type: 'text' },
      { name: 'accountNumber', labelBn: 'অ্যাকাউন্ট নম্বর', labelEn: 'Account Number', type: 'text' },
    ],
  },

  workshops: {
    key: 'workshops',
    titleBn: 'ওয়ার্কশপ ও ওয়েবিনার',
    titleEn: 'Workshops & Events',
    descriptionBn: 'ফ্রি ও প্রিমিয়াম লাইভ সেশন, মিটিং লিংক ও সিডিউল।',
    descriptionEn: 'Schedule interactive webinars, workshops, and attendee quotas.',
    icon: Video,
    tableName: 'workshops',
    primaryField: 'title',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: true,
    statusOptions: [
      { value: 'UPCOMING', labelBn: 'আসন্ন (Upcoming)', labelEn: 'Upcoming' },
      { value: 'LIVE', labelBn: 'চলমান লাইভ (Live)', labelEn: 'Live' },
      { value: 'COMPLETED', labelBn: 'সমাপ্ত (Completed)', labelEn: 'Completed' },
    ],
    columns: [
      { key: 'title', headerBn: 'ওয়ার্কশপ শিরোনাম', headerEn: 'Title', sortable: true },
      { key: 'date', headerBn: 'তারিখ', headerEn: 'Date', type: 'date', sortable: true },
      { key: 'startTime', headerBn: 'সময়', headerEn: 'Time' },
      { key: 'duration', headerBn: 'স্থায়িত্ব (মি.)', headerEn: 'Duration (min)' },
      {
        key: 'status',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { UPCOMING: 'primary', LIVE: 'success', COMPLETED: 'neutral', CANCELLED: 'danger' },
      },
    ],
    formFields: [
      { name: 'title', labelBn: 'ওয়ার্কশপ শিরোনাম (English)', labelEn: 'Title', type: 'text', required: true },
      { name: 'titleBn', labelBn: 'ওয়ার্কশপ শিরোনাম (বাংলা)', labelEn: 'Title (Bangla)', type: 'text' },
      { name: 'description', labelBn: 'ওয়ার্কশপের বিবরণ', labelEn: 'Description', type: 'textarea', required: true },
      { name: 'date', labelBn: 'তারিখ ও সময় (ISO format: YYYY-MM-DDTHH:mm:ssZ)', labelEn: 'Date (ISO)', type: 'text', required: true },
      { name: 'startTime', labelBn: 'প্রদর্শিত সময় (যেমন: রাত ৮:০০)', labelEn: 'Start Time', type: 'text' },
      { name: 'meetingLink', labelBn: 'লাইভ মিটিং লিংক (Zoom / Meet)', labelEn: 'Meeting Link', type: 'text' },
      { name: 'registrationLimit', labelBn: 'রেজিস্ট্রেশন লিমিট', labelEn: 'Registration Limit', type: 'number' },
      {
        name: 'status',
        labelBn: 'স্ট্যাটাস',
        labelEn: 'Status',
        type: 'select',
        options: [
          { value: 'UPCOMING', labelBn: 'Upcoming', labelEn: 'Upcoming' },
          { value: 'LIVE', labelBn: 'Live', labelEn: 'Live' },
          { value: 'COMPLETED', labelBn: 'Completed', labelEn: 'Completed' },
        ],
      },
    ],
  },

  testimonials: {
    key: 'testimonials',
    titleBn: 'টেস্টমোনিয়াল ও রিভিউ',
    titleEn: 'Testimonials',
    descriptionBn: 'শিক্ষার্থীদের মূল্যায়ন, রেটিং এবং হোমপেজ ফিচার অনুমোদন।',
    descriptionEn: 'Moderate user reviews, ratings, and featured homepage badges.',
    icon: MessageSquareQuote,
    tableName: 'testimonials',
    primaryField: 'studentName',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: true,
    columns: [
      { key: 'studentName', headerBn: 'শিক্ষার্থীর নাম', headerEn: 'Student', sortable: true },
      { key: 'designation', headerBn: 'পদবী/কোম্পানি', headerEn: 'Designation' },
      { key: 'rating', headerBn: 'রেটিং', headerEn: 'Rating', sortable: true },
      {
        key: 'isApproved',
        headerBn: 'অনুমোদিত',
        headerEn: 'Approved',
        type: 'badge',
        badgeVariants: { true: 'success', false: 'warning' },
      },
      {
        key: 'isFeatured',
        headerBn: 'ফিচার্ড',
        headerEn: 'Featured',
        type: 'badge',
        badgeVariants: { true: 'primary', false: 'neutral' },
      },
    ],
    formFields: [
      { name: 'studentName', labelBn: 'শিক্ষার্থীর নাম', labelEn: 'Student Name', type: 'text', required: true },
      { name: 'designation', labelBn: 'পদবী / প্রতিষ্ঠান', labelEn: 'Designation', type: 'text', required: true },
      { name: 'testimonial', labelBn: 'মন্তব্য / রিভিউ', labelEn: 'Review Text', type: 'textarea', required: true },
      { name: 'rating', labelBn: 'রেটিং (১ থেকে ৫)', labelEn: 'Rating (1 to 5)', type: 'number', required: true },
      { name: 'isApproved', labelBn: 'অনুমোদিত (Approved)', labelEn: 'Is Approved', type: 'boolean' },
      { name: 'isFeatured', labelBn: 'হোমপেজে ফিচার করুন', labelEn: 'Is Featured', type: 'boolean' },
    ],
  },

  leads: {
    key: 'leads',
    titleBn: 'কর্পোরেট ট্রেনিং লিড',
    titleEn: 'Corporate Leads',
    descriptionBn: 'প্রতিষ্ঠানসমূহের ট্রেনিং রিকোয়ারমেন্টস ও সেলস পাইপলাইন।',
    descriptionEn: 'Track enterprise training requests, company leads, and pipelines.',
    icon: Briefcase,
    tableName: 'corporate_leads',
    primaryField: 'companyName',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: false,
    statusOptions: [
      { value: 'NEW', labelBn: 'নতুন (New)', labelEn: 'New' },
      { value: 'CONTACTED', labelBn: 'যোগাযোগকৃত (Contacted)', labelEn: 'Contacted' },
      { value: 'PROPOSAL_SENT', labelBn: 'প্রস্তাব পাঠানো হয়েছে (Proposal Sent)', labelEn: 'Proposal Sent' },
      { value: 'CONVERTED', labelBn: 'সফল (Converted)', labelEn: 'Converted' },
      { value: 'REJECTED', labelBn: 'বাতিল (Rejected)', labelEn: 'Rejected' },
    ],
    columns: [
      { key: 'name', headerBn: 'যোগাযোগকারী', headerEn: 'Contact Name', sortable: true },
      { key: 'companyName', headerBn: 'প্রতিষ্ঠান', headerEn: 'Company', sortable: true },
      { key: 'phone', headerBn: 'ফোন নম্বর', headerEn: 'Phone' },
      { key: 'teamSize', headerBn: 'টিম সাইজ', headerEn: 'Team Size' },
      {
        key: 'status',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { NEW: 'warning', CONTACTED: 'primary', PROPOSAL_SENT: 'neutral', CONVERTED: 'success', REJECTED: 'danger' },
      },
      { key: 'createdAt', headerBn: 'তারিখ', headerEn: 'Date', type: 'date', sortable: true },
    ],
    formFields: [
      { name: 'name', labelBn: 'যোগাযোগকারীর নাম', labelEn: 'Contact Person Name', type: 'text', required: true },
      { name: 'companyName', labelBn: 'কোম্পানি বা প্রতিষ্ঠানের নাম', labelEn: 'Company Name', type: 'text' },
      { name: 'phone', labelBn: 'ফোন নম্বর', labelEn: 'Phone Number', type: 'text', required: true },
      { name: 'email', labelBn: 'অফিসিয়াল ইমেইল', labelEn: 'Official Email', type: 'text' },
      { name: 'teamSize', labelBn: 'সম্ভাব্য শিক্ষার্থীর সংখ্যা', labelEn: 'Team Size', type: 'number' },
      { name: 'requirements', labelBn: 'ট্রেনিং রিকোয়ারমেন্টস', labelEn: 'Training Requirements', type: 'textarea' },
      {
        name: 'status',
        labelBn: 'লিড স্ট্যাটাস',
        labelEn: 'Lead Status',
        type: 'select',
        options: [
          { value: 'NEW', labelBn: 'New', labelEn: 'New' },
          { value: 'CONTACTED', labelBn: 'Contacted', labelEn: 'Contacted' },
          { value: 'PROPOSAL_SENT', labelBn: 'Proposal Sent', labelEn: 'Proposal Sent' },
          { value: 'CONVERTED', labelBn: 'Converted', labelEn: 'Converted' },
        ],
      },
      { name: 'notes', labelBn: 'অভ্যন্তরীণ নোটস', labelEn: 'Internal Notes', type: 'textarea' },
    ],
  },

  categories: {
    key: 'categories',
    titleBn: 'কোর্স ক্যাটাগরি',
    titleEn: 'Course Categories',
    descriptionBn: 'বিষয়ভিত্তিক কোর্স ক্যাটাগরি, আইকন ও ডিসপ্লে অর্ডার।',
    descriptionEn: 'Manage topic taxonomies, display ordering, and icons.',
    icon: FolderTree,
    tableName: 'categories',
    primaryField: 'name',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    hasSoftDelete: true,
    columns: [
      { key: 'name', headerBn: 'ক্যাটাগরির নাম', headerEn: 'Category Name', sortable: true },
      { key: 'slug', headerBn: 'স্লাগ', headerEn: 'Slug' },
      { key: 'icon', headerBn: 'আইকন', headerEn: 'Icon' },
      { key: 'sortOrder', headerBn: 'ক্রম (Order)', headerEn: 'Sort Order', sortable: true },
      {
        key: 'isActive',
        headerBn: 'স্ট্যাটাস',
        headerEn: 'Status',
        type: 'badge',
        badgeVariants: { true: 'success', false: 'danger' },
      },
    ],
    formFields: [
      { name: 'name', labelBn: 'ক্যাটাগরি নাম (English)', labelEn: 'Category Name', type: 'text', required: true },
      { name: 'nameBn', labelBn: 'ক্যাটাগরি নাম (বাংলা)', labelEn: 'Category Name (Bangla)', type: 'text' },
      { name: 'description', labelBn: 'সংক্ষিপ্ত বিবরণ', labelEn: 'Description', type: 'textarea' },
      { name: 'icon', labelBn: 'আইকন কোড (যেমন: BookOpen, Code)', labelEn: 'Icon Name', type: 'text' },
      { name: 'sortOrder', labelBn: 'প্রদর্শন ক্রম (Order)', labelEn: 'Sort Order', type: 'number' },
      { name: 'isActive', labelBn: 'সক্রিয় স্ট্যাটাস', labelEn: 'Is Active', type: 'boolean' },
    ],
  },
};

