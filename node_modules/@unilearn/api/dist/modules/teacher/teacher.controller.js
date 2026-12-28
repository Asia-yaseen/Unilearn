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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeacherController = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const fs_1 = require("fs");
const path_1 = require("path");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let TeacherController = class TeacherController {
    db;
    constructor(db) {
        this.db = db;
    }
    async teacher(userId) {
        if (!userId)
            throw new common_1.ForbiddenException('Teacher access is required.');
        const role = await this.db.query(`SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Teacher') AND EXISTS (SELECT 1 FROM users u WHERE u.id=$1 AND u.status='ACTIVE')`, [userId]);
        if (!role.rows.length)
            throw new common_1.ForbiddenException('Teacher access is required.');
        return userId;
    }
    async assignedCourse(userId, courseId) {
        const result = await this.db.query('SELECT 1 FROM course_teachers WHERE user_id=$1 AND course_id=$2', [userId, courseId]);
        if (!result.rows.length)
            throw new common_1.ForbiddenException('You are not assigned to this course.');
    }
    async ownedAssignment(userId, assignmentId) {
        const result = await this.db.query(`SELECT a.id FROM assignments a JOIN course_teachers ct ON ct.course_id=a.course_id
      WHERE a.id=$1 AND ct.user_id=$2`, [assignmentId, userId]);
        if (!result.rows.length)
            throw new common_1.ForbiddenException('You cannot modify this assignment.');
    }
    async departments(userId) {
        await this.teacher(userId);
        return this.db.query(`SELECT id,name,code FROM departments WHERE status='ACTIVE' ORDER BY name`).then(r => r.rows);
    }
    async departmentRequest(userId) {
        await this.teacher(userId);
        const result = await this.db.query(`
      SELECT tdr.*, d.name AS department_name FROM teacher_department_requests tdr
      JOIN departments d ON d.id=tdr.department_id
      WHERE tdr.teacher_id=$1 ORDER BY tdr.updated_at DESC LIMIT 1`, [userId]);
        return result.rows[0] || null;
    }
    async requestDepartment(userId, body) {
        await this.teacher(userId);
        if (!body.departmentId)
            throw new common_1.BadRequestException('Select a department.');
        const department = await this.db.query(`SELECT id FROM departments WHERE id=$1 AND status='ACTIVE'`, [body.departmentId]);
        if (!department.rows.length)
            throw new common_1.BadRequestException('Department not found.');
        const result = await this.db.query(`
      INSERT INTO teacher_department_requests (teacher_id, department_id, status)
      VALUES ($1,$2,'PENDING')
      ON CONFLICT (teacher_id, department_id) DO UPDATE SET status='PENDING', reviewed_by=NULL, reviewed_at=NULL, updated_at=CURRENT_TIMESTAMP
      RETURNING *`, [userId, body.departmentId]);
        return result.rows[0];
    }
    async profile(userId) {
        await this.teacher(userId);
        const result = await this.db.query(`SELECT id,email,display_name,created_at,updated_at,status
      FROM users WHERE id=$1`, [userId]);
        return result.rows[0];
    }
    async updateProfile(userId, body) {
        await this.teacher(userId);
        if (!body?.displayName?.trim() && !body?.email?.trim())
            throw new common_1.BadRequestException('Provide a profile field to update.');
        const result = await this.db.query(`UPDATE users SET display_name=COALESCE($1,display_name),email=COALESCE($2,email),
      updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING id,email,display_name,created_at,updated_at,status`, [body.displayName?.trim() || null, body.email?.trim().toLowerCase() || null, userId]);
        return result.rows[0];
    }
    async courses(userId) {
        await this.teacher(userId);
        const result = await this.db.query(`SELECT c.*,d.name department_name,s.name semester_name,
      (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') student_count
      FROM course_teachers ct JOIN courses c ON c.id=ct.course_id
      LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id
      WHERE ct.user_id=$1 ORDER BY COALESCE(d.name, ''), c.title`, [userId]);
        return result.rows;
    }
    async students(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        const result = await this.db.query(`SELECT u.id,u.email,u.display_name,u.status FROM enrollments e
      JOIN users u ON u.id=e.student_id WHERE e.course_id=$1 AND e.status='ACTIVE' ORDER BY u.display_name`, [courseId]);
        return result.rows;
    }
    async resources(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query('SELECT * FROM resources WHERE course_id=$1 ORDER BY created_at DESC', [courseId])).rows;
    }
    async createResource(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        const course = await this.db.query('SELECT department_id FROM courses WHERE id=$1', [courseId]);
        if (!course.rows[0] || !body.title?.trim() || !body.storageKey?.trim())
            throw new common_1.BadRequestException('Resource details are required.');
        const result = await this.db.query(`INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification,published_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *`, [userId, course.rows[0].department_id, courseId, body.title.trim(), body.resourceType || 'NOTES', body.storageKey.trim(), body.classification || 'NOTES']);
        return result.rows[0];
    }
    async createResources(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!Array.isArray(body.files) || !body.files.length || body.files.length > 20)
            throw new common_1.BadRequestException('Upload between 1 and 20 resources.');
        const course = await this.db.query('SELECT department_id FROM courses WHERE id=$1', [courseId]);
        if (!course.rows[0])
            throw new common_1.BadRequestException('Course not found.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const created = [];
            for (const file of body.files) {
                if (!file.title?.trim() || !file.storageKey?.trim())
                    throw new common_1.BadRequestException('Every resource requires a name and file key.');
                const result = await client.query(`INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification,published_at)
          VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *`, [userId, course.rows[0].department_id, courseId, file.title.trim(), file.resourceType || 'DOCUMENT', file.storageKey.trim(), file.classification || 'NOTES']);
                created.push(result.rows[0]);
            }
            await client.query('COMMIT');
            return { uploaded: created.length, resources: created };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async uploadResources(userId, courseId, files) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!files?.length)
            throw new common_1.BadRequestException('Select at least one file.');
        const course = await this.db.query('SELECT department_id FROM courses WHERE id=$1', [courseId]);
        if (!course.rows[0])
            throw new common_1.BadRequestException('Course not found.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const created = [];
            for (const file of files) {
                const relativePath = `uploads/resources/${file.filename}`;
                const result = await client.query(`
          INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification,
            original_name,mime_type,file_size,published_at)
          VALUES ($1,$2,$3,$4,$5,$6,'NOTES',$7,$8,$9,CURRENT_TIMESTAMP) RETURNING *`, [userId, course.rows[0].department_id, courseId, file.originalname, ((0, path_1.extname)(file.originalname).replace('.', '') || 'FILE').toUpperCase(),
                    relativePath, file.originalname, file.mimetype, file.size]);
                created.push(result.rows[0]);
            }
            await client.query('COMMIT');
            return { uploaded: created.length, resources: created };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async updateResource(userId, resourceId, body) {
        await this.teacher(userId);
        const owned = await this.db.query('SELECT id FROM resources WHERE id=$1 AND owner_id=$2', [resourceId, userId]);
        if (!owned.rows.length)
            throw new common_1.ForbiddenException('You cannot modify this resource.');
        const result = await this.db.query(`UPDATE resources SET title=COALESCE($1,title), published_at=CASE WHEN $2 THEN CURRENT_TIMESTAMP ELSE NULL END,
      updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *`, [body.title?.trim() || null, body.published ?? null, resourceId]);
        return result.rows[0];
    }
    async deleteResource(userId, resourceId) {
        await this.teacher(userId);
        const owned = await this.db.query('SELECT id FROM resources WHERE id=$1 AND owner_id=$2', [resourceId, userId]);
        if (!owned.rows.length)
            throw new common_1.ForbiddenException('You cannot delete this resource.');
        const result = await this.db.query('DELETE FROM resources WHERE id=$1 RETURNING id', [resourceId]);
        return { deleted: true, id: result.rows[0].id };
    }
    async createAssignment(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!body.title?.trim() || !body.deadlineAt || Number(body.maximumScore) <= 0)
            throw new common_1.BadRequestException('Assignment details are required.');
        const result = await this.db.query(`INSERT INTO assignments(course_id,creator_id,title,instructions,deadline_at,maximum_score,submission_policy,published_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *`, [courseId, userId, body.title.trim(), body.instructions || '', body.deadlineAt, body.maximumScore, body.submissionPolicy || 'ON_TIME_ONLY']);
        return result.rows[0];
    }
    async assignments(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query('SELECT * FROM assignments WHERE course_id=$1 ORDER BY deadline_at DESC', [courseId])).rows;
    }
    async updateAssignment(userId, assignmentId, body) {
        await this.teacher(userId);
        await this.ownedAssignment(userId, assignmentId);
        if (body.maximumScore !== undefined && Number(body.maximumScore) <= 0)
            throw new common_1.BadRequestException('Maximum score must be positive.');
        const result = await this.db.query(`
      UPDATE assignments SET title=COALESCE($1,title),instructions=COALESCE($2,instructions),
        deadline_at=COALESCE($3,deadline_at),maximum_score=COALESCE($4,maximum_score),
        submission_policy=COALESCE($5,submission_policy),
        published_at=CASE WHEN $6 THEN COALESCE(published_at,CURRENT_TIMESTAMP) ELSE NULL END,
        updated_at=CURRENT_TIMESTAMP WHERE id=$7 RETURNING *`, [body.title?.trim() || null, body.instructions ?? null, body.deadlineAt || null, body.maximumScore ?? null, body.submissionPolicy || null, body.published ?? null, assignmentId]);
        return result.rows[0];
    }
    async deleteAssignment(userId, assignmentId) {
        await this.teacher(userId);
        await this.ownedAssignment(userId, assignmentId);
        const submissions = await this.db.query('SELECT 1 FROM submissions WHERE assignment_id=$1 LIMIT 1', [assignmentId]);
        if (submissions.rows.length)
            throw new common_1.BadRequestException('Assignment cannot be deleted after submissions are recorded.');
        const result = await this.db.query('DELETE FROM assignments WHERE id=$1 RETURNING id', [assignmentId]);
        return { deleted: true, id: result.rows[0].id };
    }
    async submissions(userId, assignmentId) {
        await this.teacher(userId);
        await this.ownedAssignment(userId, assignmentId);
        return (await this.db.query(`SELECT s.*,u.display_name,u.email FROM submissions s JOIN users u ON u.id=s.student_id
      WHERE s.assignment_id=$1 ORDER BY s.submitted_at DESC`, [assignmentId])).rows;
    }
    async grade(userId, submissionId, body) {
        await this.teacher(userId);
        const owned = await this.db.query(`SELECT s.id,a.maximum_score FROM submissions s JOIN assignments a ON a.id=s.assignment_id
      JOIN course_teachers ct ON ct.course_id=a.course_id WHERE s.id=$1 AND ct.user_id=$2`, [submissionId, userId]);
        if (!owned.rows[0])
            throw new common_1.ForbiddenException('You cannot grade this submission.');
        if (Number(body.score) < 0 || Number(body.score) > Number(owned.rows[0].maximum_score))
            throw new common_1.BadRequestException('Score exceeds assignment marks.');
        const result = await this.db.query(`UPDATE submissions SET score=$1,feedback=$2,status='GRADED',updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *`, [body.score, body.feedback || '', submissionId]);
        return result.rows[0];
    }
    async quizzes(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query('SELECT * FROM quizzes WHERE course_id=$1 ORDER BY starts_at DESC', [courseId])).rows;
    }
    async createQuiz(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!body.title?.trim() || !body.startsAt || !body.endsAt || Number(body.maximumScore) <= 0)
            throw new common_1.BadRequestException('Quiz details are required.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const quiz = await client.query(`INSERT INTO quizzes(course_id,creator_id,title,settings,starts_at,ends_at,maximum_score,published_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *`, [courseId, userId, body.title.trim(), JSON.stringify({ timeLimitMinutes: Number(body.timeLimitMinutes || 30) }), body.startsAt, body.endsAt, body.maximumScore]);
            for (const [index, question] of (body.questions || []).entries()) {
                await client.query(`INSERT INTO quiz_questions(quiz_id,prompt,options,correct_answer,marks,sort_order,question_type) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [quiz.rows[0].id, question.prompt, JSON.stringify(question.options || []), question.correctAnswer || '', question.marks || 1, index, (question.questionType || 'MCQ').toUpperCase()]);
            }
            await client.query('COMMIT');
            return quiz.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async updateQuiz(userId, quizId, body) {
        await this.teacher(userId);
        const owned = await this.db.query(`SELECT q.id FROM quizzes q JOIN course_teachers ct ON ct.course_id=q.course_id
      WHERE q.id=$1 AND ct.user_id=$2`, [quizId, userId]);
        if (!owned.rows.length)
            throw new common_1.ForbiddenException('You cannot modify this quiz.');
        if (body.maximumScore !== undefined && Number(body.maximumScore) <= 0)
            throw new common_1.BadRequestException('Maximum score must be positive.');
        if (body.startsAt && body.endsAt && new Date(body.endsAt) <= new Date(body.startsAt))
            throw new common_1.BadRequestException('Quiz end time must be after start time.');
        const result = await this.db.query(`
      UPDATE quizzes SET title=COALESCE($1,title),starts_at=COALESCE($2,starts_at),ends_at=COALESCE($3,ends_at),
        maximum_score=COALESCE($4,maximum_score),
        settings=CASE WHEN $5 IS NULL THEN settings ELSE jsonb_set(settings,'{timeLimitMinutes}',$5::jsonb) END,
        published_at=CASE WHEN $6 THEN COALESCE(published_at,CURRENT_TIMESTAMP) ELSE NULL END,
        updated_at=CURRENT_TIMESTAMP WHERE id=$7 RETURNING *`, [body.title?.trim() || null, body.startsAt || null, body.endsAt || null, body.maximumScore ?? null,
            body.timeLimitMinutes === undefined ? null : JSON.stringify(Number(body.timeLimitMinutes)), body.published ?? null, quizId]);
        return result.rows[0];
    }
    async deleteQuiz(userId, quizId) {
        await this.teacher(userId);
        const owned = await this.db.query(`SELECT q.id FROM quizzes q JOIN course_teachers ct ON ct.course_id=q.course_id
      WHERE q.id=$1 AND ct.user_id=$2`, [quizId, userId]);
        if (!owned.rows.length)
            throw new common_1.ForbiddenException('You cannot delete this quiz.');
        const attempts = await this.db.query('SELECT 1 FROM quiz_attempts WHERE quiz_id=$1 LIMIT 1', [quizId]);
        if (attempts.rows.length)
            throw new common_1.BadRequestException('Quiz cannot be deleted after attempts are recorded.');
        const result = await this.db.query('DELETE FROM quizzes WHERE id=$1 RETURNING id', [quizId]);
        return { deleted: true, id: result.rows[0].id };
    }
    async quizAttempts(userId, quizId) {
        await this.teacher(userId);
        const owned = await this.db.query(`SELECT q.id FROM quizzes q JOIN course_teachers ct ON ct.course_id=q.course_id
      WHERE q.id=$1 AND ct.user_id=$2`, [quizId, userId]);
        if (!owned.rows.length)
            throw new common_1.ForbiddenException('You cannot view this quiz.');
        return (await this.db.query(`SELECT qa.*,u.display_name,u.email FROM quiz_attempts qa JOIN users u ON u.id=qa.student_id
      WHERE qa.quiz_id=$1 ORDER BY qa.updated_at DESC`, [quizId])).rows;
    }
    async attendance(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query(`SELECT s.*,json_agg(json_build_object('studentId',r.student_id,'status',r.status) ORDER BY r.student_id) FILTER (WHERE r.id IS NOT NULL) records
      FROM attendance_sessions s LEFT JOIN attendance_records r ON r.session_id=s.id WHERE s.course_id=$1 GROUP BY s.id ORDER BY s.session_at DESC`, [courseId])).rows;
    }
    async recordAttendance(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        const validStatuses = new Set(['PRESENT', 'ABSENT', 'EXCUSED', 'LATE']);
        if (!body.sessionAt || !Array.isArray(body.records) || body.records.some(record => !record.studentId || !validStatuses.has(record.status)))
            throw new common_1.BadRequestException('Attendance details are invalid.');
        const sessionAt = new Date(body.sessionAt);
        const opensAt = new Date(body.attendanceOpensAt || sessionAt.getTime() - 15 * 60_000);
        const closesAt = new Date(body.attendanceClosesAt || sessionAt.getTime() + 30 * 60_000);
        if (![sessionAt, opensAt, closesAt].every(date => !Number.isNaN(date.getTime())) || closesAt <= opensAt)
            throw new common_1.BadRequestException('Attendance timeframe is invalid.');
        const now = new Date();
        if (now < opensAt || now > closesAt)
            throw new common_1.BadRequestException('Attendance can only be recorded during the configured class timeframe.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const session = await client.query(`INSERT INTO attendance_sessions(course_id,teacher_id,session_at,topic,attendance_opens_at,attendance_closes_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [courseId, userId, sessionAt.toISOString(), body.topic || 'Class session', opensAt.toISOString(), closesAt.toISOString()]);
            for (const record of body.records || []) {
                await client.query(`INSERT INTO attendance_records(session_id,student_id,status,recorded_by)
          VALUES ($1,$2,$3,$4) ON CONFLICT (session_id,student_id) DO UPDATE SET status=EXCLUDED.status,recorded_by=EXCLUDED.recorded_by,updated_at=CURRENT_TIMESTAMP`, [session.rows[0].id, record.studentId, record.status, userId]);
            }
            await client.query('COMMIT');
            return session.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async results(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query(`SELECT r.*,u.display_name,u.email FROM results r JOIN users u ON u.id=r.student_id
      WHERE r.course_id=$1 ORDER BY r.created_at DESC`, [courseId])).rows;
    }
    async publishResult(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!body.studentId || !body.activityType || !body.activityId || Number(body.maximumScore) <= 0 || Number(body.score) < 0)
            throw new common_1.BadRequestException('Result details are required.');
        const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId, body.studentId]);
        if (!enrolled.rows.length)
            throw new common_1.ForbiddenException('Result can only be published for an enrolled student.');
        const result = await this.db.query(`INSERT INTO results(course_id,student_id,activity_type,activity_id,score,maximum_score,published_at)
      VALUES ($1,$2,$3,$4,$5,$6,CURRENT_TIMESTAMP) ON CONFLICT (student_id,activity_type,activity_id)
      DO UPDATE SET score=EXCLUDED.score,maximum_score=EXCLUDED.maximum_score,published_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP RETURNING *`, [courseId, body.studentId, body.activityType, body.activityId, body.score, body.maximumScore]);
        return result.rows[0];
    }
    async correctResult(userId, resultId, body) {
        await this.teacher(userId);
        const owned = await this.db.query(`SELECT r.* FROM results r JOIN course_teachers ct ON ct.course_id=r.course_id
      WHERE r.id=$1 AND ct.user_id=$2`, [resultId, userId]);
        if (!owned.rows[0])
            throw new common_1.ForbiddenException('You cannot correct this result.');
        const maximum = body.maximumScore ?? Number(owned.rows[0].maximum_score);
        if (maximum <= 0 || Number(body.score) < 0 || Number(body.score) > maximum)
            throw new common_1.BadRequestException('Score must be within maximum marks.');
        await this.db.query(`INSERT INTO result_corrections(result_id,corrected_by,previous_score,previous_maximum_score,new_score,new_maximum_score,feedback)
      VALUES ($1,$2,$3,$4,$5,$6,$7)`, [resultId, userId, owned.rows[0].score, owned.rows[0].maximum_score, body.score, maximum, body.feedback || '']);
        const result = await this.db.query(`UPDATE results SET score=$1,maximum_score=$2,updated_at=CURRENT_TIMESTAMP
      WHERE id=$3 RETURNING *`, [body.score, maximum, resultId]);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'RESULT_CORRECTED','result',$2,$3)`, [userId, resultId, { score: body.score, maximumScore: maximum, feedback: body.feedback || '' }]);
        return result.rows[0];
    }
    async resultCorrections(userId, resultId) {
        await this.teacher(userId);
        const owned = await this.db.query(`SELECT r.id FROM results r JOIN course_teachers ct ON ct.course_id=r.course_id
      WHERE r.id=$1 AND ct.user_id=$2`, [resultId, userId]);
        if (!owned.rows.length)
            throw new common_1.ForbiddenException('You cannot view this result history.');
        return (await this.db.query(`SELECT rc.*,u.display_name AS corrected_by_name
      FROM result_corrections rc LEFT JOIN users u ON u.id=rc.corrected_by
      WHERE rc.result_id=$1 ORDER BY rc.created_at DESC`, [resultId])).rows;
    }
    async report(userId, courseId, studentId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId, studentId]);
        if (!enrolled.rows.length)
            throw new common_1.ForbiddenException('Student is not enrolled in this course.');
        const [student, attendance, assignments, quizzes, results] = await Promise.all([
            this.db.query('SELECT id,email,display_name,status FROM users WHERE id=$1', [studentId]),
            this.db.query(`SELECT count(*)::int sessions,count(*) FILTER (WHERE r.status IN ('PRESENT','LATE'))::int present
        FROM attendance_sessions s JOIN attendance_records r ON r.session_id=s.id WHERE s.course_id=$1 AND r.student_id=$2`, [courseId, studentId]),
            this.db.query(`SELECT round(avg(s.score/a.maximum_score*100),2) average FROM submissions s JOIN assignments a ON a.id=s.assignment_id
        WHERE a.course_id=$1 AND s.student_id=$2 AND s.score IS NOT NULL`, [courseId, studentId]),
            this.db.query(`SELECT round(avg(score),2) average FROM quiz_attempts WHERE student_id=$1 AND quiz_id IN (SELECT id FROM quizzes WHERE course_id=$2)`, [studentId, courseId]),
            this.db.query(`SELECT round(avg(score/maximum_score*100),2) average FROM results WHERE course_id=$1 AND student_id=$2 AND published_at IS NOT NULL`, [courseId, studentId]),
        ]);
        return { student: student.rows[0], attendance: attendance.rows[0], assignmentAverage: assignments.rows[0].average, quizAverage: quizzes.rows[0].average, resultAverage: results.rows[0].average };
    }
    async conversations(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query(`SELECT c.* FROM conversations c
      WHERE c.course_id=$1 AND EXISTS (
        SELECT 1 FROM conversation_participants teacher_participant
        WHERE teacher_participant.conversation_id=c.id AND teacher_participant.user_id=$2
      ) ORDER BY c.updated_at DESC`, [courseId, userId])).rows;
    }
    async announcements(userId, courseId) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        return (await this.db.query(`
      SELECT c.*,m.body AS latest_message,m.sent_at AS latest_sent_at
      FROM conversations c
      LEFT JOIN LATERAL (SELECT body,sent_at FROM messages WHERE conversation_id=c.id ORDER BY sent_at DESC LIMIT 1) m ON true
      WHERE c.course_id=$1 AND c.kind='ANNOUNCEMENT'
      ORDER BY c.updated_at DESC`, [courseId])).rows;
    }
    async publishAnnouncement(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!body.content?.trim())
            throw new common_1.BadRequestException('Announcement content is required.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const conversation = await client.query(`INSERT INTO conversations(course_id,kind) VALUES ($1,'ANNOUNCEMENT') RETURNING *`, [courseId]);
            const text = body.title?.trim() ? `${body.title.trim()}\n\n${body.content.trim()}` : body.content.trim();
            await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, userId]);
            const students = await client.query(`SELECT student_id FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`, [courseId]);
            for (const student of students.rows) {
                await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, student.student_id]);
            }
            await client.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3)`, [conversation.rows[0].id, userId, text]);
            await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'COURSE_ANNOUNCEMENT_PUBLISHED','conversation',$2,$3)`, [userId, conversation.rows[0].id, { courseId, title: body.title || '' }]);
            await client.query('COMMIT');
            return conversation.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async privateChat(userId, courseId, body) {
        await this.teacher(userId);
        await this.assignedCourse(userId, courseId);
        if (!body.studentId)
            throw new common_1.BadRequestException('Select a student.');
        const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId, body.studentId]);
        if (!enrolled.rows.length)
            throw new common_1.ForbiddenException('Student is not enrolled in this course.');
        const existing = await this.db.query(`
      SELECT c.id FROM conversations c
      JOIN conversation_participants p1 ON p1.conversation_id=c.id AND p1.user_id=$2 AND p1.left_at IS NULL
      JOIN conversation_participants p2 ON p2.conversation_id=c.id AND p2.user_id=$3 AND p2.left_at IS NULL
      WHERE c.course_id=$1 AND c.kind='DIRECT' LIMIT 1`, [courseId, userId, body.studentId]);
        if (existing.rows[0])
            return existing.rows[0];
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const conversation = await client.query(`INSERT INTO conversations(course_id,kind) VALUES ($1,'DIRECT') RETURNING *`, [courseId]);
            await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2),($1,$3) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, userId, body.studentId]);
            await client.query('COMMIT');
            return conversation.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
};
exports.TeacherController = TeacherController;
__decorate([
    (0, common_1.Get)('departments'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "departments", null);
__decorate([
    (0, common_1.Get)('department-request'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "departmentRequest", null);
__decorate([
    (0, common_1.Post)('department-request'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "requestDepartment", null);
__decorate([
    (0, common_1.Get)('profile'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "profile", null);
__decorate([
    (0, common_1.Patch)('profile'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Get)('courses'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "courses", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/students'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "students", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/resources'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "resources", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/resources'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "createResource", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/resources/batch'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "createResources", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/resources/upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 20, {
        storage: (0, multer_1.diskStorage)({
            destination: (_req, _file, callback) => {
                const destination = (0, path_1.join)(process.cwd(), 'uploads', 'resources');
                if (!(0, fs_1.existsSync)(destination))
                    (0, fs_1.mkdirSync)(destination, { recursive: true });
                callback(null, destination);
            },
            filename: (_req, file, callback) => {
                const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
                callback(null, `${Date.now()}-${safeName}`);
            },
        }),
        limits: { fileSize: 25 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Array]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "uploadResources", null);
__decorate([
    (0, common_1.Patch)('resources/:resourceId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('resourceId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "updateResource", null);
__decorate([
    (0, common_2.Delete)('resources/:resourceId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('resourceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "deleteResource", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/assignments'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "createAssignment", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/assignments'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "assignments", null);
__decorate([
    (0, common_1.Patch)('assignments/:assignmentId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('assignmentId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "updateAssignment", null);
__decorate([
    (0, common_2.Delete)('assignments/:assignmentId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('assignmentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "deleteAssignment", null);
__decorate([
    (0, common_1.Get)('assignments/:assignmentId/submissions'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('assignmentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "submissions", null);
__decorate([
    (0, common_1.Patch)('submissions/:submissionId/grade'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('submissionId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "grade", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/quizzes'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "quizzes", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/quizzes'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "createQuiz", null);
__decorate([
    (0, common_1.Patch)('quizzes/:quizId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('quizId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "updateQuiz", null);
__decorate([
    (0, common_2.Delete)('quizzes/:quizId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('quizId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "deleteQuiz", null);
__decorate([
    (0, common_1.Get)('quizzes/:quizId/attempts'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('quizId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "quizAttempts", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/attendance'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "attendance", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/attendance'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "recordAttendance", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/results'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "results", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/results'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "publishResult", null);
__decorate([
    (0, common_1.Patch)('results/:resultId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('resultId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "correctResult", null);
__decorate([
    (0, common_1.Get)('results/:resultId/corrections'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('resultId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "resultCorrections", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/report/:studentId'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Param)('studentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "report", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/conversations'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "conversations", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/announcements'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "announcements", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/announcements'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "publishAnnouncement", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/private-chat'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Param)('courseId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TeacherController.prototype, "privateChat", null);
exports.TeacherController = TeacherController = __decorate([
    (0, common_1.Controller)('teacher'),
    (0, auth_decorators_1.Roles)('Teacher'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], TeacherController);
//# sourceMappingURL=teacher.controller.js.map