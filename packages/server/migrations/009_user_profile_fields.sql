-- 009_user_profile_fields.sql
-- Editable profile fields for the Settings page (email remains locked).

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS display_name VARCHAR(120),
  ADD COLUMN IF NOT EXISTS company VARCHAR(120),
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;
