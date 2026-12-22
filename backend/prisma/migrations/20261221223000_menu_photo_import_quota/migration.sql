-- Add configurable AI photo menu import quota per plan
ALTER TABLE "tenant_plan_limit_overrides"
  ADD COLUMN IF NOT EXISTS "menu_photo_import_limit" INTEGER;

UPDATE "tenant_plan_limit_overrides"
SET "menu_photo_import_limit" = CASE "plan_key"
  WHEN 'free' THEN 1
  WHEN 'starter' THEN 5
  WHEN 'pro' THEN 15
  WHEN 'pro_team' THEN 15
  WHEN 'premium' THEN 15
  ELSE 1
END
WHERE "menu_photo_import_limit" IS NULL;

-- Track AI photo menu import preview usage per tenant
CREATE TABLE IF NOT EXISTS "menu_photo_import_usage" (
  "id" TEXT NOT NULL,
  "tenant_id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "year_month" TEXT NOT NULL,
  "photo_count" INTEGER NOT NULL DEFAULT 1,
  "model" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "menu_photo_import_usage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "menu_photo_import_usage_tenant_id_year_month_idx"
  ON "menu_photo_import_usage"("tenant_id", "year_month");

CREATE INDEX IF NOT EXISTS "menu_photo_import_usage_tenant_id_created_at_idx"
  ON "menu_photo_import_usage"("tenant_id", "created_at");

CREATE INDEX IF NOT EXISTS "menu_photo_import_usage_user_id_created_at_idx"
  ON "menu_photo_import_usage"("user_id", "created_at");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'menu_photo_import_usage_user_id_fkey'
  ) THEN
    ALTER TABLE "menu_photo_import_usage"
      ADD CONSTRAINT "menu_photo_import_usage_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
