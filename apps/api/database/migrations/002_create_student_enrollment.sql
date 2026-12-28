CREATE TABLE IF NOT EXISTS student_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  student_id VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(320) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20) NOT NULL,
  nationality VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(100) NOT NULL,
  department VARCHAR(200) NOT NULL,
  program VARCHAR(200) NOT NULL,
  selected_course VARCHAR(200) NOT NULL,
  enrollment_year INTEGER NOT NULL,
  enrollment_type VARCHAR(50) NOT NULL DEFAULT 'Undergraduate',
  guardian_name VARCHAR(200) NOT NULL,
  guardian_phone VARCHAR(30) NOT NULL,
  guardian_relation VARCHAR(50) NOT NULL,
  previous_school VARCHAR(200) NOT NULL,
  previous_qualification VARCHAR(200) NOT NULL,
  emergency_contact VARCHAR(200) NOT NULL,
  emergency_phone VARCHAR(30) NOT NULL,
  medical_information TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE student_enrollments ADD COLUMN IF NOT EXISTS selected_course VARCHAR(200);
UPDATE student_enrollments SET selected_course='Not specified' WHERE selected_course IS NULL;
ALTER TABLE student_enrollments ALTER COLUMN selected_course SET NOT NULL;

INSERT INTO departments (name, code)
VALUES
  ('Computer Science', 'CS'),
  ('Business Administration', 'BUS'),
  ('Engineering', 'ENG'),
  ('Arts & Humanities', 'ART')
  ,
  ('Natural Sciences', 'SCI'),
  ('Health Sciences', 'HSC')
ON CONFLICT (code) DO NOTHING;

INSERT INTO semesters (name, starts_on, ends_on)
VALUES ('Academic Year 2026-2027', '2026-09-01', '2027-06-30')
ON CONFLICT DO NOTHING;

INSERT INTO courses (department_id, semester_id, code, title, description)
SELECT d.id, s.id, course.code, course.title, course.description
FROM (VALUES
  ('CS101', 'Introduction to Programming', 'Learn programming fundamentals, problem solving, and application development.'),
  ('CS205', 'Database Systems', 'Understand relational databases, SQL, normalization, and database design.'),
  ('CS301', 'Web Development', 'Build responsive, modern websites using frontend and backend technologies.'),
  ('CS310', 'Computer Networks', 'Explore network models, protocols, security, and connected systems.'),
  ('BUS101', 'Business Management', 'Develop practical knowledge of leadership, operations, and organizations.'),
  ('BUS205', 'Accounting Fundamentals', 'Learn financial statements, bookkeeping, and core accounting principles.'),
  ('ENG101', 'Engineering Mathematics', 'Apply mathematics and analytical methods in engineering.'),
  ('ENG210', 'Circuit Analysis', 'Study electrical circuits, components, signals, and measurements.'),
  ('ART101', 'English Communication', 'Improve academic writing, presentation, and professional communication.'),
  ('ART205', 'World Literature', 'Explore influential literary works and cultural perspectives.'),
  ('SCI101', 'General Physics', 'Study mechanics, energy, waves, and fundamental physical principles.'),
  ('HSC101', 'Health and Wellness', 'Understand personal wellbeing, health education, and prevention.')
) AS course(code, title, description)
CROSS JOIN LATERAL (
  SELECT id FROM departments WHERE code = CASE
    WHEN course.code LIKE 'BUS%' THEN 'BUS'
    WHEN course.code LIKE 'ENG%' THEN 'ENG'
    WHEN course.code LIKE 'ART%' THEN 'ART'
    WHEN course.code LIKE 'SCI%' THEN 'SCI'
    WHEN course.code LIKE 'HSC%' THEN 'HSC'
    ELSE 'CS'
  END LIMIT 1
) d
CROSS JOIN LATERAL (SELECT id FROM semesters WHERE name = 'Academic Year 2026-2027' LIMIT 1) s
WHERE NOT EXISTS (SELECT 1 FROM courses c WHERE c.code = course.code);
