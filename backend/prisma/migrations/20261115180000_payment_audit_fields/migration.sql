-- AlterTable
ALTER TABLE "payments" ADD COLUMN "bankName" TEXT,
ADD COLUMN "bankBranch" TEXT,
ADD COLUMN "accountNumber" TEXT,
ADD COLUMN "bankSlipUrl" TEXT,
ADD COLUMN "adminNotes" TEXT,
ADD COLUMN "verifiedBy" TEXT,
ADD COLUMN "verifiedAt" TIMESTAMP(3);

