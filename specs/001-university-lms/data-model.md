# Data Model

The initial schema contains exactly 20 application tables.

## 1. users

Stores account identity and lifecycle: `id`, `email`, `password_hash`, `display_name`, `status`,
timestamps. Email is unique. Deactivation preserves historical relationships and denies sign-in.

## 2. roles

Canonical role definitions: `id`, `name`, timestamps. Administrator, Teacher, and Student names
are unique.

## 3. user_roles

Many-to-many assignment between `users` and `roles`. The user and role pair is unique.

## 4. departments

Academic units: `id`, `name`, `code`, timestamps. Code is unique.

## 5. semesters

Academic periods: `id`, `name`, `starts_on`, `ends_on`, timestamps. End date must follow start date.

## 6. courses

Course offering: `id`, `department_id`, `semester_id`, `code`, `title`, `description`, `status`,
timestamps. Course code is unique within a semester.

## 7. course_teachers

Teacher assignment: `course_id`, `user_id`. The pair is unique and the user must hold Teacher role.

## 8. enrollments

Student course participation: `id`, `course_id`, `student_id`, `status`, timestamps. Course and
student pair are unique. States are pending, active, completed, and withdrawn.

## 9. resources

Central learning material metadata: `id`, `owner_id`, `department_id`, `course_id nullable`,
`title`, `resource_type`, `storage_key`, `classification`, `published_at`, timestamps. Course can
be null for institution-level resources.

## 10. assignments

Course work definition: `id`, `course_id`, `creator_id`, `title`, `instructions`, `deadline_at`,
`maximum_score`, `submission_policy`, `published_at`. Deadline and score must be valid.

## 11. submissions

Student assignment work: `id`, `assignment_id`, `student_id`, `storage_key nullable`,
`submitted_at`, `status`, `score nullable`, `feedback`, timestamps. Assignment and student pair are
unique. States are draft, submitted, graded, and returned.

## 12. quizzes

Assessment definition: `id`, `course_id`, `creator_id`, `title`, `settings`, `starts_at`, `ends_at`,
`maximum_score`, `published_at`. The schedule and score are validated.

## 13. quiz_attempts

Student assessment attempt: `id`, `quiz_id`, `student_id`, `started_at`, `submitted_at`, `answers`,
`score nullable`, `status`. Active duplicate attempts follow a quiz policy.

## 14. attendance_sessions

Scheduled course meeting: `id`, `course_id`, `teacher_id`, `session_at`, `topic`, timestamps.

## 15. attendance_records

Student presence: `id`, `session_id`, `student_id`, `status`, `recorded_by`, timestamps. The
student/session pair is unique. States are present, absent, excused, and late.

## 16. results

Published academic outcome: `id`, `course_id`, `student_id`, `activity_type`, `activity_id`, `score`,
`maximum_score`, `published_at`, timestamps. The student/activity target is unique.

## 17. conversations

Communication container: `id`, `course_id nullable`, `kind`, timestamps. Kinds include direct,
course group, and announcement.

## 18. conversation_participants

Conversation membership: `conversation_id`, `user_id`, `joined_at`, `left_at nullable`. The pair is
unique. Course authorization governs active participation.

## 19. messages

Conversation content: `id`, `conversation_id`, `sender_id`, `body`, `sent_at`, timestamps. Content
length is bounded.

## 20. audit_events

Non-sensitive security and academic history: `id`, `actor_id nullable`, `action`, `entity_type`,
`entity_id`, `metadata`, `created_at`. Metadata excludes credentials and message bodies.

## Relationships and Integrity

- Users have many roles through `user_roles`.
- Courses belong to one department and semester; teachers and students link through
  `course_teachers` and `enrollments`.
- Activities, resources, attendance, results, and conversations belong to course scope as applicable.
- Result revisions and all material academic actions are recorded transactionally.
- Private and course conversations are visible only to authorized participants.
