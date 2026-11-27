-- AlterTable
ALTER TABLE "Automation" ADD COLUMN     "emailPageEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "emailPageLang" TEXT NOT NULL DEFAULT 'es',
ADD COLUMN     "emailPageTitle" TEXT,
ADD COLUMN     "emailPageText" TEXT,
ADD COLUMN     "emailPageButton" TEXT,
ADD COLUMN     "emailPageDestination" TEXT;
