"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AssessmentsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentsController = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const promises_1 = require("fs/promises");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let AssessmentsController = AssessmentsController_1 = class AssessmentsController {
    db;
    logger = new common_1.Logger(AssessmentsController_1.name);
    constructor(db) {
        this.db = db;
    }
    async studentAssignments(request) {
        return (await this.db.query(`
      SELECT a.*,c.code AS course_code,c.title AS course_title,
        s.id AS submission_id,s.status AS submission_status,s.storage_key,s.original_name,
        s.mime_type,s.file_size,s.score,s.feedback,s.submitted_at
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN assignments a ON a.course_id=c.id
      LEFT JOIN submissions s ON s.assignment_id=a.id AND s.student_id=$1
      WHERE e.student_id=$1 AND e.status='ACTIVE' AND a.published_at IS NOT NULL
      ORDER BY a.deadline_at ASC`, [request.authUser?.id])).rows;
    }
    async studentSubmit(request, id, body) {
        const assignment = await this.db.query(`
      SELECT a.id,a.deadline_at,a.submission_policy
      FROM assignments a
      JOIN enrollments e ON e.course_id=a.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE a.id=$2 AND a.published_at IS NOT NULL`, [request.authUser?.id, id]);
        if (!assignment.rows[0])
            throw new common_1.ForbiddenException('Assignment is not available for your account.');
        if (new Date() > new Date(assignment.rows[0].deadline_at) && assignment.rows[0].submission_policy === 'ON_TIME_ONLY') {
            throw new common_1.BadRequestException('The assignment deadline has passed.');
        }
        const storageKey = body.storageKey?.trim() || null;
        if (storageKey && !/^https?:\/\//i.test(storageKey)) {
            throw new common_1.BadRequestException('Use the assignment file upload to submit files.');
        }
        const r = await this.db.query(`
      INSERT INTO submissions(assignment_id,student_id,storage_key,status,submitted_at)
      VALUES ($1,$2,$3,'SUBMITTED',CURRENT_TIMESTAMP)
      ON CONFLICT (assignment_id,student_id) DO UPDATE
      SET storage_key=EXCLUDED.storage_key,status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP
      RETURNING *`, [id, request.authUser?.id, storageKey]);
        return r.rows[0];
    }
    async uploadAssignmentSubmission(request, assignmentId, file) {
        if (!file?.buffer?.length)
            throw new common_1.BadRequestException('Select a file to submit.');
        const studentId = request.authUser?.id;
        const assignment = await this.db.query(`
      SELECT a.id,a.deadline_at,a.submission_policy
      FROM assignments a
      JOIN enrollments e ON e.course_id=a.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE a.id=$2 AND a.published_at IS NOT NULL`, [studentId, assignmentId]);
        if (!assignment.rows[0])
            throw new common_1.ForbiddenException('Assignment is not available for your account.');
        if (new Date() > new Date(assignment.rows[0].deadline_at) && assignment.rows[0].submission_policy === 'ON_TIME_ONLY') {
            throw new common_1.BadRequestException('The assignment deadline has passed.');
        }
        const originalName = (0, path_1.basename)(file.originalname).replace(/[\u0000-\u001f\u007f"]/g, '_').slice(0, 255) || 'submission';
        const directory = (0, path_1.resolve)(process.cwd(), 'uploads', 'submissions');
        const filePath = (0, path_1.resolve)(directory, (0, crypto_1.randomUUID)());
        await (0, promises_1.mkdir)(directory, { recursive: true });
        await (0, promises_1.writeFile)(filePath, file.buffer, { flag: 'wx' });
        try {
            const result = await this.db.query(`
        INSERT INTO submissions(assignment_id,student_id,storage_key,original_name,mime_type,file_size,status,submitted_at)
        VALUES ($1,$2,$3,$4,$5,$6,'SUBMITTED',CURRENT_TIMESTAMP)
        ON CONFLICT (assignment_id,student_id) DO UPDATE SET
          storage_key=EXCLUDED.storage_key,original_name=EXCLUDED.original_name,mime_type=EXCLUDED.mime_type,
          file_size=EXCLUDED.file_size,status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP,
          score=NULL,feedback='',updated_at=CURRENT_TIMESTAMP
        RETURNING *`, [assignmentId, studentId, `uploads/submissions/${(0, path_1.basename)(filePath)}`, originalName, file.mimetype, file.size]);
            return result.rows[0];
        }
        catch (error) {
            try {
                await (0, promises_1.unlink)(filePath);
            }
            catch (cleanupError) {
                this.logger.error(`Could not remove failed assignment upload ${(0, path_1.basename)(filePath)}.`, cleanupError instanceof Error ? cleanupError.stack : undefined);
            }
            throw error;
        }
    }
    async downloadAssignmentSubmission(request, submissionId) {
        const result = await this.db.query(`
      SELECT s.id,s.student_id,s.storage_key,s.original_name,s.mime_type,a.course_id,
        EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=a.course_id AND e.student_id=$2 AND e.status='ACTIVE') AS student_enrolled
      FROM submissions s JOIN assignments a ON a.id=s.assignment_id
      WHERE s.id=$1`, [submissionId, request.authUser?.id]);
        const submission = result.rows[0];
        if (!submission)
            throw new common_1.NotFoundException('Assignment submission not found.');
        const roles = request.authUser?.roles || [];
        const isAdmin = roles.some(role => /^(Admin|Administrator)$/i.test(role));
        const isStudent = roles.some(role => /^Student$/i.test(role));
        const isTeacher = roles.some(role => /^Teacher$/i.test(role));
        if (isStudent && (submission.student_id !== request.authUser?.id || !submission.student_enrolled)) {
            throw new common_1.ForbiddenException('You cannot access this submission.');
        }
        if (isTeacher) {
            const assigned = await this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [submission.course_id, request.authUser?.id]);
            if (!assigned.rows.length)
                throw new common_1.ForbiddenException('You cannot access this submission.');
        }
        if (!isAdmin && !isStudent && !isTeacher)
            throw new common_1.ForbiddenException('You cannot access this submission.');
        const storageKey = String(submission.storage_key || '');
        if (!storageKey.startsWith('uploads/submissions/'))
            throw new common_1.NotFoundException('Uploaded assignment file not found.');
        const directory = (0, path_1.resolve)(process.cwd(), 'uploads', 'submissions');
        const filePath = (0, path_1.resolve)(directory, (0, path_1.basename)(storageKey));
        if (!filePath.startsWith(`${directory}${path_1.sep}`) || !(0, fs_1.existsSync)(filePath)) {
            throw new common_1.NotFoundException('Uploaded assignment file not found.');
        }
        const downloadName = String(submission.original_name || 'submission').replace(/["\r\n]/g, '_');
        return new common_1.StreamableFile((0, fs_1.createReadStream)(filePath), {
            type: submission.mime_type || 'application/octet-stream',
            disposition: `attachment; filename="${downloadName}"`,
        });
    }
    async studentQuizzes(request) {
        return (await this.db.query(`
      SELECT q.*,c.code AS course_code,c.title AS course_title,
        qa.id AS attempt_id,qa.status AS attempt_status,qa.score,qa.submitted_at
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN quizzes q ON q.course_id=c.id
      LEFT JOIN quiz_attempts qa ON qa.quiz_id=q.id AND qa.student_id=$1
      WHERE e.student_id=$1 AND e.status='ACTIVE' AND q.published_at IS NOT NULL
      ORDER BY q.starts_at DESC`, [request.authUser?.id])).rows;
    }
    async studentQuizAttempt(request, quizId) {
        const quiz = await this.db.query(`
      SELECT q.* FROM quizzes q
      JOIN enrollments e ON e.course_id=q.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE q.id=$2 AND q.published_at IS NOT NULL
        AND CURRENT_TIMESTAMP BETWEEN q.starts_at AND q.ends_at`, [request.authUser?.id, quizId]);
        if (!quiz.rows[0])
            throw new common_1.ForbiddenException('Quiz is not available for your account or schedule.');
        const existing = await this.db.query(`SELECT * FROM quiz_attempts WHERE quiz_id=$1 AND student_id=$2`, [quizId, request.authUser?.id]);
        if (existing.rows[0]?.status !== 'IN_PROGRESS') {
            if (existing.rows[0])
                throw new common_1.BadRequestException('You have already submitted this quiz.');
        }
        const r = existing.rows[0]
            ? existing.rows[0]
            : (await this.db.query(`INSERT INTO quiz_attempts(quiz_id,student_id,status) VALUES ($1,$2,'IN_PROGRESS') RETURNING *`, [quizId, request.authUser?.id])).rows[0];
        const questions = await this.db.query(`SELECT id,prompt,options,marks,question_type FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order`, [quizId]);
        return { attempt: r, questions: questions.rows };
    }
    async studentSubmitQuiz(request, attemptId, body) {
        const attempt = await this.db.query(`
      SELECT qa.*,q.course_id,q.maximum_score FROM quiz_attempts qa JOIN quizzes q ON q.id=qa.quiz_id
      JOIN enrollments e ON e.course_id=q.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE qa.id=$2 AND qa.student_id=$1 AND qa.status='IN_PROGRESS'`, [request.authUser?.id, attemptId]);
        if (!attempt.rows[0])
            throw new common_1.ForbiddenException('Quiz attempt is not available.');
        const questions = await this.db.query(`SELECT id,correct_answer,marks,question_type FROM quiz_questions WHERE quiz_id=$1`, [attempt.rows[0].quiz_id]);
        let score = 0;
        for (const question of questions.rows) {
            const answer = String(body.answers?.[question.id] || '').trim().toLowerCase();
            if (answer && answer === String(question.correct_answer || '').trim().toLowerCase())
                score += Number(question.marks);
        }
        score = Math.min(score, Number(attempt.rows[0].maximum_score));
        const r = await this.db.query(`
      UPDATE quiz_attempts SET answers=$1,score=$2,status='GRADED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP
      WHERE id=$3 RETURNING *`, [body.answers || {}, score, attemptId]);
        const percentage = attempt.rows[0].maximum_score > 0 ? score / Number(attempt.rows[0].maximum_score) * 100 : 0;
        return { ...r.rows[0], percentage: Math.round(percentage * 100) / 100 };
    }
    assignments(courseId) {
        return this.db.query('SELECT * FROM assignments WHERE course_id=$1 ORDER BY deadline_at DESC', [courseId]).then(r => r.rows);
    }
    async createAssignment(courseId, b) {
        if (!b.creatorId || !b.title?.trim() || !b.deadlineAt || !(Number(b.maximumScore) > 0))
            throw new common_1.BadRequestException('Assignment details are required.');
        const r = await this.db.query(`INSERT INTO assignments(course_id,creator_id,title,instructions,deadline_at,maximum_score)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [courseId, b.creatorId, b.title.trim(), b.instructions || '', b.deadlineAt, b.maximumScore]);
        return r.rows[0];
    }
    publishAssignment(id) {
        return this.db.query('UPDATE assignments SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0]);
    }
    async submit(request, id, body) {
        return this.studentSubmit(request, id, body);
    }
    submissions(id) {
        return this.db.query(`SELECT s.*,u.email,u.display_name FROM submissions s JOIN users u ON u.id=s.student_id WHERE s.assignment_id=$1`, [id]).then(r => r.rows);
    }
    async grade(id, b) {
        const r = await this.db.query(`UPDATE submissions SET score=$1,feedback=$2,status='GRADED',updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *`, [b.score, b.feedback || '', id]);
        return r.rows[0];
    }
    quizzes(courseId) {
        return this.db.query('SELECT * FROM quizzes WHERE course_id=$1 ORDER BY starts_at DESC', [courseId]).then(r => r.rows);
    }
    publishQuiz(id) {
        return this.db.query('UPDATE quizzes SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0]);
    }
    questions(quizId) {
        return this.db.query(`SELECT id,prompt,options,marks,question_type
      FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order`, [quizId]).then(r => r.rows);
    }
    async createQuiz(courseId, b) {
        const r = await this.db.query(`INSERT INTO quizzes(course_id,creator_id,title,settings,starts_at,ends_at,maximum_score)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [courseId, b.creatorId, b.title, b.settings || {}, b.startsAt, b.endsAt, b.maximumScore]);
        return r.rows[0];
    }
    async attempt(quizId, b) {
        const r = await this.db.query(`INSERT INTO quiz_attempts(quiz_id,student_id,status) VALUES ($1,$2,'IN_PROGRESS') RETURNING *`, [quizId, b.studentId]);
        return r.rows[0];
    }
    async submitQuiz(attemptId, b) {
        const attempt = await this.db.query('SELECT quiz_id FROM quiz_attempts WHERE id=$1', [attemptId]);
        if (!attempt.rows.length)
            throw new common_1.BadRequestException('Quiz attempt not found.');
        const questions = await this.db.query('SELECT id,prompt,correct_answer,marks,question_type FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order', [attempt.rows[0].quiz_id]);
        const answers = b.answers && typeof b.answers === 'object' ? b.answers : {};
        let score = 0;
        for (const question of questions.rows) {
            const studentAnswer = String(answers[question.id] || '').trim();
            const expectedAnswer = String(question.correct_answer || '').trim();
            const matches = question.question_type === 'MCQ'
                ? studentAnswer.toLocaleLowerCase() === expectedAnswer.toLocaleLowerCase()
                : studentAnswer.toLocaleLowerCase() === expectedAnswer.toLocaleLowerCase();
            if (matches)
                score += Number(question.marks);
        }
        const quiz = await this.db.query('SELECT maximum_score FROM quizzes WHERE id=$1', [attempt.rows[0].quiz_id]);
        const totalScore = Math.min(score, Number(quiz.rows[0]?.maximum_score || score));
        const percentage = quiz.rows[0]?.maximum_score > 0 ? Math.round(totalScore / Number(quiz.rows[0].maximum_score) * 10000) / 100 : 0;
        const r = await this.db.query(`UPDATE quiz_attempts SET answers=$1,score=$2,status='GRADED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *`, [answers, totalScore, attemptId]);
        return { ...r.rows[0], maximumScore: Number(quiz.rows[0]?.maximum_score || totalScore), percentage, resultVisibleSeconds: 0, result: percentage >= 50 ? 'PASS' : 'FAIL' };
    }
};
exports.AssessmentsController = AssessmentsController;
__decorate([
    (0, common_1.Get)('student/assignments'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "studentAssignments", null);
__decorate([
    (0, common_1.Post)('student/assignments/:assignmentId/submissions'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('assignmentId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "studentSubmit", null);
__decorate([
    (0, common_1.Post)('student/assignments/:assignmentId/submissions/upload'),
    (0, auth_decorators_1.Roles)('Student'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 25 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('assignmentId')),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "uploadAssignmentSubmission", null);
__decorate([
    (0, common_1.Get)('student/assignments/submissions/:submissionId/download'),
    (0, auth_decorators_1.Roles)('Student', 'Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('submissionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "downloadAssignmentSubmission", null);
__decorate([
    (0, common_1.Get)('student/quizzes'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "studentQuizzes", null);
__decorate([
    (0, common_1.Post)('student/quizzes/:quizId/attempt'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('quizId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "studentQuizAttempt", null);
__decorate([
    (0, common_1.Post)('student/quiz-attempts/:attemptId/submit'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('attemptId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "studentSubmitQuiz", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/assignments'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AssessmentsController.prototype, "assignments", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/assignments'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "createAssignment", null);
__decorate([
    (0, common_1.Post)('assignments/:assignmentId/publish'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('assignmentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AssessmentsController.prototype, "publishAssignment", null);
__decorate([
    (0, common_1.Post)('assignments/:assignmentId/submissions'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('assignmentId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "submit", null);
__decorate([
    (0, common_1.Get)('assignments/:assignmentId/submissions'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('assignmentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AssessmentsController.prototype, "submissions", null);
__decorate([
    (0, common_1.Patch)('submissions/:submissionId/grade'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('submissionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "grade", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/quizzes'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AssessmentsController.prototype, "quizzes", null);
__decorate([
    (0, common_1.Post)('quizzes/:quizId/publish'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('quizId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AssessmentsController.prototype, "publishQuiz", null);
__decorate([
    (0, common_1.Get)('quizzes/:quizId/questions'),
    __param(0, (0, common_1.Param)('quizId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AssessmentsController.prototype, "questions", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/quizzes'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "createQuiz", null);
__decorate([
    (0, common_1.Post)('quizzes/:quizId/attempts'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Param)('quizId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "attempt", null);
__decorate([
    (0, common_1.Post)('attempts/:attemptId/submit'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Param)('attemptId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AssessmentsController.prototype, "submitQuiz", null);
exports.AssessmentsController = AssessmentsController = AssessmentsController_1 = __decorate([
    (0, common_1.Controller)(),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], AssessmentsController);
//# sourceMappingURL=assessments.controller.js.map