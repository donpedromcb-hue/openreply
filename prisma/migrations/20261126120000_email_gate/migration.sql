-- AlterTable
ALTER TABLE "Automation" ADD COLUMN     "emailGateEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "emailPromptMessage" TEXT,
ADD COLUMN     "emailRetryMessage" TEXT;

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "instagramAccountId" TEXT NOT NULL,
    "igUserId" TEXT NOT NULL,
    "username" TEXT,
    "email" TEXT NOT NULL,
    "automationId" TEXT,
    "automationName" TEXT,
    "keyword" TEXT,
    "ghlContactId" TEXT,
    "syncedAt" TIMESTAMP(3),
    "syncError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailRequest" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "instagramAccountId" TEXT NOT NULL,
    "automationId" TEXT NOT NULL,
    "igUserId" TEXT NOT NULL,
    "keyword" TEXT,
    "retries" INTEGER NOT NULL DEFAULT 0,
    "fulfilledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Lead_instagramAccountId_igUserId_key" ON "Lead"("instagramAccountId", "igUserId");

-- CreateIndex
CREATE INDEX "Lead_workspaceId_idx" ON "Lead"("workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "EmailRequest_automationId_igUserId_key" ON "EmailRequest"("automationId", "igUserId");

-- CreateIndex
CREATE INDEX "EmailRequest_instagramAccountId_igUserId_idx" ON "EmailRequest"("instagramAccountId", "igUserId");
