# UniLearn Project Documentation

## Architecture

The React frontend communicates with a NestJS API through `/api`. The API uses a PostgreSQL connection pool and SQL migrations. Browser authentication uses a signed HTTP-only cookie. Roles and course relationships are checked on protected API operations.

## Database relationships

- Users connect to roles through `user_roles`.
- Courses connect to departments and semesters.
- `course_teachers` assigns teachers to courses.
- `enrollments` assigns students to courses.
- `student_enrollments` stores detailed application records.
- Resources, assignments, quizzes, attendance, results, conversations, and audit events link to academic records.

## Main modules

### Administrator

Dashboard totals, student and teacher management, department and semester management, course and offering management, teacher assignment, attendance/results reports, announcements, settings, and audit events.

### Teacher

Assigned course list, enrolled students, resource upload/download management, assignments and submissions, quiz creation and attempts, attendance, results and corrections, progress reports, announcements, and private student chat.

### Student

Profile and registration number, enrolled courses, published resources, assignment submission, quiz attempts and results, attendance, published results and grades, progress reports, announcements, and private teacher chat.

## File storage

Teachers upload files through `/api/teacher/courses/:courseId/resources/upload`. Files are stored under `apps/api/uploads/resources`. PostgreSQL stores metadata, original name, MIME type, size, course, owner, and storage key. Students download only their enrolled-course files through `/api/resources/:id/download`.

## Permissions

The API verifies session identity and role metadata. Teacher course endpoints verify `course_teachers`. Student course, resource, progress, and message endpoints verify active enrollment or conversation participation.

## Testing
Final validation included:

- Frontend build and TypeScript check
- Frontend lint
- NestJS API build and TypeScript check
- PostgreSQL migration and table checks
- Foreign-key and orphan relationship checks
- Admin, Teacher, and Student role smoke tests
- Real resource upload/download permission tests
- Announcement, conversation, assignment, quiz, attendance, result, and report API tests
- Production startup validation with and without `SESSION_SECRET`

Browser automation is not a permanent test suite in the repository. Add Playwright or Jest E2E tests before a production release.
