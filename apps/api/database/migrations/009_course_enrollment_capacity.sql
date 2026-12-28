ALTER TABLE courses
  ADD COLUMN IF NOT EXISTS capacity INTEGER;

UPDATE courses
SET capacity = 60
WHERE capacity IS NULL;

ALTER TABLE courses
  ALTER COLUMN capacity SET NOT NULL,
  ALTER COLUMN capacity SET DEFAULT 60;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'courses_capacity_check'
      AND conrelid = 'courses'::regclass
  ) THEN
    ALTER TABLE courses
      ADD CONSTRAINT courses_capacity_check CHECK (capacity > 0);
  END IF;
END $$;
