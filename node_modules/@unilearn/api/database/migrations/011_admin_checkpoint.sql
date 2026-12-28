ALTER TABLE users
  ADD COLUMN IF NOT EXISTS registration_number VARCHAR(50);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_registration_number
  ON users(registration_number) WHERE registration_number IS NOT NULL;

CREATE TABLE IF NOT EXISTS system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO system_settings(key,value) VALUES
  ('general', '{"institutionName":"UniLearn University","theme":"Light","maintenanceMode":false}'::jsonb),
  ('academic', '{"passingGrade":40,"defaultMaxEnrollment":60}'::jsonb)
ON CONFLICT (key) DO NOTHING;

CREATE SEQUENCE IF NOT EXISTS student_registration_seq;
