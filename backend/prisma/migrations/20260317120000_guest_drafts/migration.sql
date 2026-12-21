-- Borradores de invitado (constructor visual público) + adopción tras registro.

CREATE TABLE IF NOT EXISTS "guest_drafts" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "template_id" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "adopted_at" TIMESTAMP(3),
    "adopted_user_id" TEXT,
    "media_bytes" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guest_drafts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "guest_drafts_expires_at_idx" ON "guest_drafts"("expires_at");
CREATE INDEX IF NOT EXISTS "guest_drafts_adopted_at_idx" ON "guest_drafts"("adopted_at");

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "pending_guest_draft_id" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "pending_guest_draft_token_hash" TEXT;
