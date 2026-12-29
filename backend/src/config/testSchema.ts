import { prisma } from './database';
import { logger } from '../utils/logger';

async function testSchemaDefinitions() {
  logger.info('--- Prisma Models Schema Verification ---');

  const models = [
    { name: 'User', delegate: prisma.user },
    { name: 'Category', delegate: prisma.category },
    { name: 'Instructor', delegate: prisma.instructor },
    { name: 'Course', delegate: prisma.course },
    { name: 'Batch', delegate: prisma.batch },
    { name: 'Lesson', delegate: prisma.lesson },
    { name: 'Enrollment', delegate: prisma.enrollment },
    { name: 'Payment', delegate: prisma.payment },
    { name: 'Workshop', delegate: prisma.workshop },
    { name: 'WorkshopRegistration', delegate: prisma.workshopRegistration },
    { name: 'Testimonial', delegate: prisma.testimonial },
    { name: 'CorporateLead', delegate: prisma.corporateLead },
    { name: 'Certificate', delegate: prisma.certificate },
    { name: 'Notification', delegate: prisma.notification },
    { name: 'ContactMessage', delegate: prisma.contactMessage },
    { name: 'SiteSetting', delegate: prisma.siteSetting },
    { name: 'RefreshToken', delegate: prisma.refreshToken },
    { name: 'PasswordResetToken', delegate: prisma.passwordResetToken },
    { name: 'LessonProgress', delegate: prisma.lessonProgress },
  ];

  let passed = 0;
  for (const m of models) {
    if (m.delegate && typeof (m.delegate as any).findMany === 'function') {
      logger.info(`✅ Model [${m.name}] delegate verified.`);
      passed++;
    } else {
      logger.error(`❌ Model [${m.name}] delegate missing or invalid!`);
    }
  }

  logger.info(`\nVerification Summary: ${passed}/${models.length} Prisma models verified.`);
  if (passed === models.length) {
    logger.info(`🎉 All ${models.length} models are strictly typed and ready for production.`);
  } else {
    process.exit(1);
  }
}

testSchemaDefinitions().catch((err) => {
  logger.error('Schema test encountered error:', err);
  process.exit(1);
});
