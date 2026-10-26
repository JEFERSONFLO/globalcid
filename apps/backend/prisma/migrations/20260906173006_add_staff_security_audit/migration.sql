-- CreateEnum
CREATE TYPE "StaffAuditAction" AS ENUM ('SESSION_REVOKED', 'ALL_SESSIONS_REVOKED', 'STAFF_CREATED', 'STAFF_UPDATED', 'STAFF_SUSPENDED', 'STAFF_REACTIVATED', 'STAFF_DELETED', 'STAFF_ROLE_CHANGED', 'STAFF_ROLE_PERMISSIONS_REPLACED', 'MASTER_TRANSFER_REQUESTED', 'MASTER_TRANSFER_CONFIRMED', 'PASSWORD_RECOVERY_REQUESTED', 'PASSWORD_RECOVERY_VALIDATED', 'PASSWORD_RESET_COMPLETED');

-- CreateTable
CREATE TABLE "StaffAuditLog" (
    "id" TEXT NOT NULL,
    "actor_account_id" TEXT,
    "target_account_id" TEXT,
    "action" "StaffAuditAction" NOT NULL,
    "metadata" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StaffAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StaffAuditLog_actor_account_id_created_at_idx" ON "StaffAuditLog"("actor_account_id", "created_at");

-- CreateIndex
CREATE INDEX "StaffAuditLog_target_account_id_created_at_idx" ON "StaffAuditLog"("target_account_id", "created_at");

-- CreateIndex
CREATE INDEX "StaffAuditLog_action_created_at_idx" ON "StaffAuditLog"("action", "created_at");

-- AddForeignKey
ALTER TABLE "StaffAuditLog" ADD CONSTRAINT "StaffAuditLog_actor_account_id_fkey" FOREIGN KEY ("actor_account_id") REFERENCES "StaffAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffAuditLog" ADD CONSTRAINT "StaffAuditLog_target_account_id_fkey" FOREIGN KEY ("target_account_id") REFERENCES "StaffAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
