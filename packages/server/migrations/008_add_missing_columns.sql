-- 008_add_missing_columns.sql
-- Adds columns queried by leads.service.js and notes.service.js.

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS expected_close_date DATE,
  ADD COLUMN IF NOT EXISTS notes TEXT;

ALTER TABLE notes
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
