# UniLearn University LMS — Final Presentation

## 1. Problem

Universities need one secure platform for academic structure, learning resources, assessment, records, communication, and reporting.

## 2. Solution

UniLearn provides three role-specific workspaces:

- Administrator
- Teacher
- Student

## 3. Technology

- React and TypeScript
- NestJS
- PostgreSQL
- Signed HTTP-only sessions
- Existing monorepo structure

## 4. Demonstration flow

1. Sign in as Administrator.
2. Show departments, semesters, courses, students, teachers, and reports.
3. Publish an announcement.
4. Sign in as Teacher.
5. Open an assigned course.
6. Upload a resource.
7. Create an assignment or quiz.
8. Mark attendance and publish a result.
9. Sign in as Student.
10. Open the enrolled course.
11. Download the resource.
12. Submit an assignment or attempt a quiz.
13. View attendance, results, progress, announcements, and private chat.

## 5. Security

- Server-side session verification
- Role guards
- Course-assignment checks
- Course-enrollment checks
- Conversation participant checks
- Active-account checks

## 6. Verification

The project includes API and frontend builds, database migration checks, live role smoke tests, real file upload/download tests, and permission-denial tests.

## 7. Production setup

- Set `SESSION_SECRET` to a strong random value.
- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` for password-reset email.
- Set `APP_BASE_URL` to the public frontend URL.
- Set `CORS_ORIGIN` to the public frontend origin.
