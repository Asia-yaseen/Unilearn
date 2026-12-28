# Tasks: UniLearn University LMS

**Input**: Design documents from `/specs/001-university-lms/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md),
[contracts/rest-api.md](./contracts/rest-api.md), [research.md](./research.md)

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Create the monorepo workspace structure in `apps/web`, `apps/api`, and `packages/`
- [ ] T002 Initialize pnpm workspace configuration in `package.json` and `pnpm-workspace.yaml`
- [ ] T003 Initialize the React TypeScript application in `apps/web/package.json`
- [ ] T004 Initialize the NestJS TypeScript application in `apps/api/package.json`
- [ ] T005 [P] Create shared contract package configuration in `packages/contracts/package.json`
- [ ] T006 [P] Create shared utility package configuration in `packages/shared/package.json`
- [ ] T007 [P] Configure TypeScript, linting, formatting, and test scripts in `tsconfig.base.json` and root configuration files
- [ ] T008 Configure local development environment variables from `apps/api/.env.example` and `apps/web/.env.example`

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure required before any user story can be implemented.

- [ ] T009 Configure PostgreSQL and Prisma migrations in `apps/api/prisma/schema.prisma`
- [ ] T010 Create the identity and authorization foundation tables in `apps/api/prisma/migrations/`
- [ ] T011 [P] Define shared API DTO and response contracts in `packages/contracts/src/`
- [ ] T012 [P] Implement global authentication guards in `apps/api/src/common/guards/auth.guard.ts`
- [ ] T013 [P] Implement role and course authorization policies in `apps/api/src/common/guards/authorization.guard.ts`
- [ ] T014 [P] Implement validated and non-sensitive API error handling in `apps/api/src/common/filters/http-exception.filter.ts`
- [ ] T015 [P] Configure structured application logging in `apps/api/src/common/logging/logger.ts`
- [ ] T016 Configure database transactions and audit helper services in `apps/api/src/common/services/audit.service.ts`
- [ ] T017 Configure object storage access in `apps/api/src/common/storage/object-storage.service.ts`
- [ ] T018 Build the authenticated application shell and role routing in `apps/web/src/app/`
- [ ] T019 Configure API client, query caching, and error handling in `apps/web/src/services/api-client.ts`
- [ ] T020 [P] Add accessible shared UI primitives in `apps/web/src/components/`
- [ ] T021 [P] Add database-backed foundation integration tests in `apps/api/test/foundation.e2e-spec.ts`

**Checkpoint**: Foundation ready; story implementation can proceed.

## Phase 3: User Story 1 - Manage Accounts and Academic Structure (Priority: P1) 🎯 MVP

**Goal**: Administrators can manage users, roles, departments, semesters, courses, and enrollments
with correct course visibility.

**Independent Test**: Create a department, semester, course, teacher, student, and enrollment,
then verify each role sees only authorized course records.

- [ ] T022 [P] [US1] Create Prisma models for roles, departments, semesters, courses, course_teachers, and enrollments in `apps/api/prisma/schema.prisma`
- [ ] T023 [P] [US1] Create contract tests for `/users`, `/departments`, `/semesters`, and `/courses` in `apps/api/test/contracts/academics.contract.spec.ts`
- [ ] T024 [US1] Implement user and role services in `apps/api/src/modules/auth/user.service.ts`
- [ ] T025 [US1] Implement sign-in and session endpoints in `apps/api/src/modules/auth/auth.controller.ts`
- [ ] T026 [P] [US1] Implement departments service and controller in `apps/api/src/modules/academics/departments/`
- [ ] T027 [P] [US1] Implement semesters service and controller in `apps/api/src/modules/academics/semesters/`
- [ ] T028 [US1] Implement courses, teacher assignment, and enrollment workflows in `apps/api/src/modules/academics/courses/`
- [ ] T029 [US1] Enforce active-account and course-scoped authorization in `apps/api/src/modules/academics/`
- [ ] T030 [US1] Create administrator management screens in `apps/web/src/features/admin/`
- [X] T031 [US1] Create teacher and student course visibility screens in `apps/web/src/features/courses/`
- [ ] T032 [US1] Add academic setup integration coverage in `apps/api/test/academic-setup.e2e-spec.ts`

**Checkpoint**: User Story 1 delivers an independently testable MVP.

## Phase 4: User Story 2 - Teach and Publish Course Resources (Priority: P1)

**Goal**: Teachers publish books, notes, and presentations to the central library for authorized
course users.

**Independent Test**: Upload all supported resource types, publish them to a course, search as a
student, and revoke access for one resource.

- [ ] T033 [P] [US2] Create the resources Prisma model with nullable `course_id`, publication metadata, and controlled storage key in `apps/api/prisma/schema.prisma`
- [ ] T034 [P] [US2] Add resource contract tests for search, publish, revoke, and download in `apps/api/test/contracts/resources.contract.spec.ts`
- [ ] T035 [US2] Implement resource metadata and publication service in `apps/api/src/modules/resources/resource.service.ts`
- [ ] T036 [US2] Implement resource upload, download, publish, and revoke endpoints in `apps/api/src/modules/resources/resource.controller.ts`
- [ ] T037 [US2] Enforce resource filters for title, type, department, semester, course, and classification in `apps/api/src/modules/resources/resource.service.ts`
- [X] T038 [US2] Enforce upload ownership and course visibility in `apps/api/src/modules/resources/resource.service.ts`
- [X] T039 [US2] Create teacher resource management UI in `apps/web/src/features/resources/TeacherResources.tsx`
- [X] T040 [US2] Create centralized resource search and download UI in `apps/web/src/features/resources/ResourceLibrary.tsx`
- [ ] T041 [US2] Add resource workflow integration coverage in `apps/api/test/resources.e2e-spec.ts`

**Checkpoint**: Resource publication and revocation are independently functional.

## Phase 5: User Story 3 - Complete Assignments and Assessments (Priority: P1)

**Goal**: Teachers create assignments and quizzes while students submit work and review published
outcomes.

**Independent Test**: Create one assignment and quiz, submit them as a student, grade them as the
teacher, and confirm consistent student-visible feedback.

- [ ] T042 [P] [US3] Create assignment, submission, quiz, and quiz_attempt Prisma models in `apps/api/prisma/schema.prisma`
- [ ] T043 [P] [US3] Add assignment and quiz contract tests in `apps/api/test/contracts/assessments.contract.spec.ts`
- [X] T044 [US3] Implement assignment creation, publication, and deadline rules in `apps/api/src/modules/assessments/assignment.service.ts`
- [ ] T045 [US3] Implement assignment submission with unique assignment/student protection in `apps/api/src/modules/assessments/submission.service.ts`
- [X] T046 [US3] Implement grading, feedback, and return transitions in `apps/api/src/modules/assessments/submission.service.ts`
- [ ] T047 [US3] Implement quiz scheduling, attempt, answer, and submission workflows in `apps/api/src/modules/assessments/quiz.service.ts`
- [ ] T048 [US3] Implement assessment controllers in `apps/api/src/modules/assessments/assessment.controller.ts`
- [X] T049 [US3] Create teacher assignment and quiz management UI in `apps/web/src/features/assessments/teacher/`
- [ ] T050 [US3] Create student submission and result review UI in `apps/web/src/features/assessments/student/`
- [ ] T051 [US3] Add assessment workflow integration coverage in `apps/api/test/assessments.e2e-spec.ts`

**Checkpoint**: Assignment and quiz workflows can be demonstrated independently.

## Phase 6: User Story 4 - Record Attendance and Academic Results (Priority: P2)

**Goal**: Teachers maintain attendance and published results while students and authorized
administrators review accurate progress.

**Independent Test**: Record attendance and a result, correct the result, verify audit history, and
open the corresponding student progress report.

- [ ] T052 [P] [US4] Create attendance_session, attendance_record, and result Prisma models in `apps/api/prisma/schema.prisma`
- [ ] T053 [P] [US4] Add attendance and result contract tests in `apps/api/test/contracts/records.contract.spec.ts`
- [X] T054 [US4] Implement attendance session and record workflows in `apps/api/src/modules/records/attendance.service.ts`
- [X] T055 [US4] Implement published result and correction workflows in `apps/api/src/modules/records/result.service.ts`
- [X] T056 [US4] Generate progress reports from published attendance and academic outcomes in `apps/api/src/modules/records/progress-report.service.ts`
- [ ] T057 [US4] Add transactional result correction audit entries in `apps/api/src/modules/records/result.service.ts`
- [X] T058 [US4] Implement records and progress controllers in `apps/api/src/modules/records/records.controller.ts`
- [X] T059 [US4] Create teacher attendance and results UI in `apps/web/src/features/records/teacher/`
- [ ] T060 [US4] Create student attendance and progress report UI in `apps/web/src/features/records/student/`
- [ ] T061 [US4] Add records workflow integration coverage in `apps/api/test/records.e2e-spec.ts`

**Checkpoint**: Academic records and progress reporting are independently functional.

## Phase 7: User Story 5 - Communicate within Authorized Courses (Priority: P2)

**Goal**: Authorized users exchange course announcements and direct/group messages without
cross-course disclosure.

**Independent Test**: Send an announcement and private course message, remove a participant, and
verify new-course communication is blocked for that participant.

- [ ] T062 [P] [US5] Create conversation, conversation_participant, message, and audit_event Prisma models in `apps/api/prisma/schema.prisma`
- [ ] T063 [P] [US5] Add messaging and audit contract tests in `apps/api/test/contracts/messaging.contract.spec.ts`
- [ ] T064 [US5] Implement conversation and participant authorization in `apps/api/src/modules/messaging/conversation.service.ts`
- [ ] T065 [US5] Implement announcement and course message delivery in `apps/api/src/modules/messaging/message.service.ts`
- [ ] T066 [US5] Prevent revoked or unenrolled users from seeing or sending course messages in `apps/api/src/modules/messaging/message.service.ts`
- [X] T067 [US5] Implement messaging and audit controllers in `apps/api/src/modules/messaging/messaging.controller.ts`
- [X] T068 [US5] Create course messaging UI in `apps/web/src/features/messaging/CourseMessaging.tsx`
- [ ] T069 [US5] Create authorized audit event UI in `apps/web/src/features/admin/AuditEvents.tsx`
- [ ] T070 [US5] Add messaging authorization integration coverage in `apps/api/test/messaging.e2e-spec.ts`

**Checkpoint**: Messaging and audit workflows are independently functional.

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T071 Run all migrations against empty and seeded PostgreSQL databases in `apps/api/prisma/migrations/`
- [ ] T072 [P] Add accessibility checks for primary role workflows in `apps/web/tests/accessibility/`
- [ ] T073 [P] Add Playwright role journeys for MVP workflows in `apps/web/tests/e2e/`
- [ ] T074 [P] Verify unauthorized access to courses, resources, results, and messages in `apps/api/test/security.e2e-spec.ts`
- [ ] T075 [P] Add repository performance checks for course lists and progress reports in `apps/api/test/performance.spec.ts`
- [ ] T076 Update monorepo setup and validation commands in `README.md` and `specs/001-university-lms/quickstart.md`
- [ ] T077 Run the complete unit, integration, contract, and end-to-end test suite from repository root
- [ ] T078 Review dependency licenses, security exposure, and supported versions in `package.json` and workspace manifests
- [ ] T079 Remove unused code and verify structured logs exclude credentials, tokens, and message bodies
- [ ] T080 Run the quickstart validation scenarios from `specs/001-university-lms/quickstart.md`

## Dependencies & Execution Order

- **Phase 1** initializes the workspace and must complete before Phase 2.
- **Phase 2** supplies authentication, authorization, database, storage, logging, and API foundations
  that block every user story.
- **Phase 3 (US1)** is the MVP foundation for academic structure and role visibility.
- **Phases 4-7** may proceed after Phase 2 and can run in parallel when staffed, subject to shared
  schema migrations being merged before story-specific work.
- **Phase 8** depends on all selected story phases being complete.

### User Story Dependencies

- **US1**: No story dependency; required by later course-scoped stories.
- **US2**: Depends on US1 course, department, and enrollment relationships.
- **US3**: Depends on US1 course and user relationships; resource and messaging stories are not
  required.
- **US4**: Depends on US1 course and enrollment relationships.
- **US5**: Depends on US1 course and enrollment relationships.

## Parallel Example: User Story 1

```text
T023 contract tests
T026 departments implementation
T027 semesters implementation
T030 administrator UI
```

## Parallel Example: User Story 2

```text
T034 resource contract tests
T039 teacher resource UI
T040 student resource library UI
```

## Parallel Example: User Story 3

```text
T043 assessment contract tests
T049 teacher assessment UI
T050 student assessment UI
```

## Parallel Example: User Story 4

```text
T053 records contract tests
T059 teacher records UI
T060 student records UI
```

## Parallel Example: User Story 5

```text
T063 messaging contract tests
T068 messaging UI
T069 audit UI
```

## Implementation Strategy

1. Complete setup and foundational infrastructure.
2. Deliver US1 as the MVP academic setup and role-isolation slice.
3. Add resources (US2), assessments (US3), records (US4), and messaging (US5) in priority order or
   in separate workstreams after US1.
4. Run the cross-cutting security, accessibility, migration, performance, and quickstart gates.
