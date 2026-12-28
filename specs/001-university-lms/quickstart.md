# Quickstart Validation

## Planned Prerequisites

- Node.js LTS
- pnpm
- PostgreSQL 16
- Object storage emulator or equivalent local service

## Planned Setup

1. Install workspace dependencies with `pnpm install`.
2. Configure local environment variables without committing secrets.
3. Start PostgreSQL and object storage.
4. Apply migrations through the documented repository command.
5. Start the API and web applications with the repository workspace command.

## Validation Scenarios

### Academic Setup

Create an administrator, department, semester, course, teacher, student, and enrollment. Confirm
the teacher sees assigned-course management and the student sees only enrolled-course data.

### Resource Workflow

Publish one book, note, and presentation. Search and filter them as a teacher and student, revoke
one resource, and confirm revoked access.

### Assessment Workflow

Create and publish one assignment and quiz. Submit both as the student and verify deadline state,
attempt state, teacher grading, feedback, and student-visible results.

### Academic Records

Record attendance and publish a result. Correct one record, confirm audit visibility for authorized
administrators, and verify a student's progress report.

### Messaging

Send an announcement and private course message, then remove a participant's enrollment. Confirm
the removed participant cannot view new course communications.

### Verification Gates

- Run unit, integration, API-contract, frontend, and end-to-end suites through repository scripts.
- Verify unauthorized course, resource, result, and message requests.
- Confirm migrations roll forward cleanly against empty and seeded PostgreSQL databases.
