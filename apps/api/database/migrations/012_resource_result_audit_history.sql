ALTER TABLE resources
  ADD COLUMN IF NOT EXISTS original_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS mime_type VARCHAR(150),
  ADD COLUMN IF NOT EXISTS file_size BIGINT;

CREATE TABLE IF NOT EXISTS result_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  result_id UUID NOT NULL REFERENCES results(id) ON DELETE CASCADE,
  corrected_by UUID REFERENCES users(id),
  previous_score NUMERIC(10,2) NOT NULL,
  previous_maximum_score NUMERIC(10,2) NOT NULL,
  new_score NUMERIC(10,2) NOT NULL,
  new_maximum_score NUMERIC(10,2) NOT NULL,
  feedback TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_result_corrections_result
  ON result_corrections(result_id,created_at DESC);
