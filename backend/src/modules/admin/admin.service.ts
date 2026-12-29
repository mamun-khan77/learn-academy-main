// ========================================================
// KhanAcademy Backend - Admin Dashboard Service
// Module: Admin Overview & Analytics
// Engine: PostgreSQL 18 with Prisma ORM
// ========================================================

import { prisma } from '../../config/database';
import { EnrollmentStatus, PaymentStatus, Role } from '@prisma/client';

export interface AdminOverviewFilterOptions {
  recentLimit?: number;
}

export class AdminService {
  /**
   * Retrieves aggregated KPI metrics, analytics trends, and recent records
   * for the administrative dashboard from PostgreSQL.
   */
  async getOverviewMetrics(options: AdminOverviewFilterOptions = {}) {
    const limit = Math.min(Math.max(Number(options.recentLimit) || 5, 1), 20);

    // Date boundary for 6-month monthly revenue trend
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // Parallel aggregate execution to prevent sequential N+1 latency
    const [
      totalStudents,
      totalInstructors,
      totalCourses,
      totalEnrollments,
      activeEnrollments,
      totalPayments,
      pendingPayments,
      completedPaymentsSum,
      recentEnrollments,
      recentPayments,
      recentRegistrations,
      coursesWithEnrollments,
      completedPaymentsInPeriod,
    ] = await Promise.all([
      // 1. Total Student Accounts
      prisma.user.count({
        where: { role: Role.STUDENT },
      }),

      // 2. Total Active Instructors
      prisma.instructor.count({
        where: { isActive: true },
      }),

      // 3. Total Courses
      prisma.course.count(),

      // 4. Total Enrollments
      prisma.enrollment.count(),

      // 5. Active Enrollments
      prisma.enrollment.count({
        where: { enrollmentStatus: EnrollmentStatus.ACTIVE },
      }),

      // 6. Total Payment Transactions
      prisma.payment.count(),

      // 7. Pending Payments (requiring reconciliation or review)
      prisma.payment.count({
        where: { paymentStatus: PaymentStatus.PENDING },
      }),

      // 8. Total Completed Revenue
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { paymentStatus: PaymentStatus.COMPLETED },
      }),

      // 9. Recent Enrollments with Student & Course Relations
      prisma.enrollment.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          enrollmentStatus: true,
          paymentStatus: true,
          progress: true,
          createdAt: true,
          enrollmentDate: true,
          student: {
            select: {
              id: true,
              fullName: true,
              email: true,
              profileImage: true,
            },
          },
          course: {
            select: {
              id: true,
              title: true,
              titleBn: true,
              slug: true,
              price: true,
            },
          },
          batch: {
            select: {
              id: true,
              batchNumber: true,
              batchName: true,
            },
          },
        },
      }),

      // 10. Recent Payments with Student & Course Relations
      prisma.payment.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          transactionId: true,
          gatewayTransactionId: true,
          amount: true,
          currency: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
          paidAt: true,
          student: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
        },
      }),

      // 11. Recent Student Registrations (Excludes password hashes and sensitive tokens)
      prisma.user.findMany({
        where: { role: Role.STUDENT },
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          status: true,
          createdAt: true,
        },
      }),

      // 12. Course-wise Enrollment Distribution (Top courses by enrollment volume)
      prisma.course.findMany({
        select: {
          id: true,
          title: true,
          titleBn: true,
          slug: true,
          price: true,
          _count: {
            select: { enrollments: true },
          },
        },
        orderBy: {
          enrollments: {
            _count: 'desc',
          },
        },
        take: 6,
      }),

      // 13. Completed Payments for Monthly Revenue Trend
      prisma.payment.findMany({
        where: {
          paymentStatus: PaymentStatus.COMPLETED,
          createdAt: {
            gte: sixMonthsAgo,
          },
        },
        select: {
          amount: true,
          createdAt: true,
        },
      }),
    ]);

    // Build chronological 6-month revenue buckets
    const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthNamesBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];

    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const bucketDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = bucketDate.getFullYear();
      const monthIdx = bucketDate.getMonth(); // 0-11

      monthlyRevenue.push({
        year,
        month: monthIdx + 1,
        monthKey: `${year}-${String(monthIdx + 1).padStart(2, '0')}`,
        labelEn: `${monthNamesEn[monthIdx]} ${year}`,
        labelBn: `${monthNamesBn[monthIdx]} ${year}`,
        revenue: 0,
        transactionsCount: 0,
      });
    }

    // Populate monthly revenue buckets
    for (const payment of completedPaymentsInPeriod) {
      const pDate = new Date(payment.createdAt);
      const pYear = pDate.getFullYear();
      const pMonth = pDate.getMonth() + 1;
      const bucket = monthlyRevenue.find((m) => m.year === pYear && m.month === pMonth);
      if (bucket) {
        bucket.revenue += Number(payment.amount);
        bucket.transactionsCount += 1;
      }
    }

    // Format Course-wise enrollment statistics
    const courseWiseEnrollments = coursesWithEnrollments.map((c) => ({
      id: c.id,
      title: c.title,
      titleBn: c.titleBn,
      slug: c.slug,
      price: Number(c.price),
      totalEnrollments: c._count.enrollments,
    }));

    // Format recent payments (convert Decimal to number)
    const formattedRecentPayments = recentPayments.map((p) => ({
      ...p,
      amount: Number(p.amount),
    }));

    // Format recent enrollments
    const formattedRecentEnrollments = recentEnrollments.map((e) => ({
      ...e,
      course: {
        ...e.course,
        price: Number(e.course.price),
      },
    }));

    return {
      kpis: {
        totalStudents,
        totalInstructors,
        totalCourses,
        totalEnrollments,
        activeEnrollments,
        totalPayments,
        pendingPayments,
        completedPaymentAmount: Number(completedPaymentsSum._sum.amount || 0),
      },
      charts: {
        monthlyRevenue,
        courseWiseEnrollments,
      },
      recent: {
        enrollments: formattedRecentEnrollments,
        payments: formattedRecentPayments,
        registrations: recentRegistrations,
      },
    };
  }
}

export const adminService = new AdminService();

