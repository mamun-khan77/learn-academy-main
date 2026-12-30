CREATE TYPE "InstructorApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

ALTER TABLE "instructors"
ADD COLUMN "qualifications" TEXT,
ADD COLUMN "approvalStatus" "InstructorApprovalStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN "reviewedAt" TIMESTAMP(3),
ADD COLUMN "reviewNotes" TEXT,
ADD COLUMN "permissions" JSONB;

ALTER TABLE "batches"
ADD COLUMN "liveMeetingUrl" TEXT,
ADD COLUMN "recordingUrl" TEXT;

CREATE TABLE "course_modules" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_modules_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "lesson_materials" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mediaType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_materials_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "lessons"
ADD COLUMN "moduleId" TEXT;

CREATE UNIQUE INDEX "course_modules_courseId_order_key" ON "course_modules"("courseId", "order");
CREATE INDEX "course_modules_courseId_idx" ON "course_modules"("courseId");
CREATE INDEX "lesson_materials_lessonId_idx" ON "lesson_materials"("lessonId");
CREATE INDEX "lessons_moduleId_idx" ON "lessons"("moduleId");

ALTER TABLE "course_modules"
ADD CONSTRAINT "course_modules_courseId_fkey"
FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "lesson_materials"
ADD CONSTRAINT "lesson_materials_lessonId_fkey"
FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "lessons"
ADD CONSTRAINT "lessons_moduleId_fkey"
FOREIGN KEY ("moduleId") REFERENCES "course_modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;
