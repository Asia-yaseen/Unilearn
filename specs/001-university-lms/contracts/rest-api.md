# UniLearn REST Contract

All endpoints require authentication except account sign-in. Role and course membership are
enforced for every operation.

## Authentication

- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/session`
- `POST /auth/password-reset/request`

## Administration and Academics

- `GET/POST /departments`
- `GET/PATCH /departments/{departmentId}`
- `GET/POST /semesters`
- `GET/POST /courses`
- `GET/PATCH /courses/{courseId}`
- `GET/POST /courses/{courseId}/teachers`
- `GET/POST /courses/{courseId}/enrollments`
- `GET/POST /users`
- `GET/PATCH /users/{userId}`

## Resources

- `GET /resources?search=&type=&department=&semester=&course=&classification=`
- `POST /resources`
- `GET /resources/{resourceId}`
- `PATCH /resources/{resourceId}`
- `POST /resources/{resourceId}/publish`
- `POST /resources/{resourceId}/revoke`
- `GET /resources/{resourceId}/download`

## Assignments and Quizzes

- `GET/POST /courses/{courseId}/assignments`
- `GET/PATCH /assignments/{assignmentId}`
- `POST /assignments/{assignmentId}/publish`
- `POST /assignments/{assignmentId}/submissions`
- `GET /assignments/{assignmentId}/submissions`
- `PATCH /submissions/{submissionId}/grade`
- `GET/POST /courses/{courseId}/quizzes`
- `POST /quizzes/{quizId}/publish`
- `POST /quizzes/{quizId}/attempts`
- `POST /attempts/{attemptId}/submit`

## Attendance and Results

- `GET/POST /courses/{courseId}/attendance-sessions`
- `PUT /attendance-sessions/{sessionId}/records`
- `GET /courses/{courseId}/attendance`
- `GET/POST /courses/{courseId}/results`
- `PATCH /results/{resultId}`
- `GET /students/{studentId}/progress-report`

## Messaging and Audit

- `GET/POST /conversations`
- `GET /conversations/{conversationId}/messages`
- `POST /conversations/{conversationId}/messages`
- `GET /courses/{courseId}/announcements`
- `POST /courses/{courseId}/announcements`
- `GET /audit-events` for authorized administrators

## Error Contract

Errors use a machine-readable code, user-safe message, request identifier, and optional
field-validation details. Validation and logs never echo restricted values. Status families are
400 invalid input, 401 unauthenticated, 403 insufficient authorization, 404 inaccessible resource,
409 state conflict or duplicate action, and 422 domain-rule violation.
