import { BadRequestException, Body, Controller, ForbiddenException, Get, Inject, Logger, NotFoundException, Param, Patch, Post, Req, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { createReadStream, existsSync } from 'fs'
import { mkdir, unlink, writeFile } from 'fs/promises'
import { FileInterceptor } from '@nestjs/platform-express'
import { memoryStorage } from 'multer'
import { basename, resolve, sep } from 'path'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../../database/database.constants'
import { Roles } from '../../auth/auth.decorators'
import type { AuthenticatedRequest } from '../../auth/auth.guard'

@Controller()
export class AssessmentsController {
  private readonly logger = new Logger(AssessmentsController.name)

  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  @Get('student/assignments')
  @Roles('Student')
  async studentAssignments(@Req() request: AuthenticatedRequest) {
    return (await this.db.query(`
      SELECT a.*,c.code AS course_code,c.title AS course_title,
        s.id AS submission_id,s.status AS submission_status,s.storage_key,s.original_name,
        s.mime_type,s.file_size,s.score,s.feedback,s.submitted_at
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN assignments a ON a.course_id=c.id
      LEFT JOIN submissions s ON s.assignment_id=a.id AND s.student_id=$1
      WHERE e.student_id=$1 AND e.status='ACTIVE' AND a.published_at IS NOT NULL
      ORDER BY a.deadline_at ASC`, [request.authUser?.id])).rows
  }

  @Post('student/assignments/:assignmentId/submissions')
  @Roles('Student')
  async studentSubmit(@Req() request: AuthenticatedRequest, @Param('assignmentId') id: string,
    @Body() body: { storageKey?: string }) {
    const assignment = await this.db.query(`
      SELECT a.id,a.deadline_at,a.submission_policy
      FROM assignments a
      JOIN enrollments e ON e.course_id=a.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE a.id=$2 AND a.published_at IS NOT NULL`, [request.authUser?.id,id])
    if (!assignment.rows[0]) throw new ForbiddenException('Assignment is not available for your account.')
    if (new Date() > new Date(assignment.rows[0].deadline_at) && assignment.rows[0].submission_policy === 'ON_TIME_ONLY') {
      throw new BadRequestException('The assignment deadline has passed.')
    }
    const storageKey = body.storageKey?.trim() || null
    if (storageKey && !/^https?:\/\//i.test(storageKey)) {
      throw new BadRequestException('Use the assignment file upload to submit files.')
    }
    const r = await this.db.query(`
      INSERT INTO submissions(assignment_id,student_id,storage_key,status,submitted_at)
      VALUES ($1,$2,$3,'SUBMITTED',CURRENT_TIMESTAMP)
      ON CONFLICT (assignment_id,student_id) DO UPDATE
      SET storage_key=EXCLUDED.storage_key,status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP
      RETURNING *`, [id,request.authUser?.id,storageKey])
    return r.rows[0]
  }

  @Post('student/assignments/:assignmentId/submissions/upload')
  @Roles('Student')
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
  }))
  async uploadAssignmentSubmission(
    @Req() request: AuthenticatedRequest,
    @Param('assignmentId') assignmentId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file?.buffer?.length) throw new BadRequestException('Select a file to submit.')
    const studentId = request.authUser?.id
    const assignment = await this.db.query(`
      SELECT a.id,a.deadline_at,a.submission_policy
      FROM assignments a
      JOIN enrollments e ON e.course_id=a.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE a.id=$2 AND a.published_at IS NOT NULL`, [studentId,assignmentId])
    if (!assignment.rows[0]) throw new ForbiddenException('Assignment is not available for your account.')
    if (new Date() > new Date(assignment.rows[0].deadline_at) && assignment.rows[0].submission_policy === 'ON_TIME_ONLY') {
      throw new BadRequestException('The assignment deadline has passed.')
    }

    const originalName = basename(file.originalname).replace(/[\u0000-\u001f\u007f"]/g, '_').slice(0, 255) || 'submission'
    const directory = resolve(process.cwd(), 'uploads', 'submissions')
    const filePath = resolve(directory, randomUUID())
    await mkdir(directory, { recursive: true })
    await writeFile(filePath, file.buffer, { flag: 'wx' })

    try {
      const result = await this.db.query(`
        INSERT INTO submissions(assignment_id,student_id,storage_key,original_name,mime_type,file_size,status,submitted_at)
        VALUES ($1,$2,$3,$4,$5,$6,'SUBMITTED',CURRENT_TIMESTAMP)
        ON CONFLICT (assignment_id,student_id) DO UPDATE SET
          storage_key=EXCLUDED.storage_key,original_name=EXCLUDED.original_name,mime_type=EXCLUDED.mime_type,
          file_size=EXCLUDED.file_size,status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP,
          score=NULL,feedback='',updated_at=CURRENT_TIMESTAMP
        RETURNING *`,
      [assignmentId,studentId,`uploads/submissions/${basename(filePath)}`,originalName,file.mimetype,file.size])
      return result.rows[0]
    } catch (error) {
      try {
        await unlink(filePath)
      } catch (cleanupError) {
        this.logger.error(`Could not remove failed assignment upload ${basename(filePath)}.`, cleanupError instanceof Error ? cleanupError.stack : undefined)
      }
      throw error
    }
  }

  @Get('student/assignments/submissions/:submissionId/download')
  @Roles('Student', 'Teacher', 'Admin', 'Administrator')
  async downloadAssignmentSubmission(@Req() request: AuthenticatedRequest, @Param('submissionId') submissionId: string) {
    const result = await this.db.query(`
      SELECT s.id,s.student_id,s.storage_key,s.original_name,s.mime_type,a.course_id,
        EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=a.course_id AND e.student_id=$2 AND e.status='ACTIVE') AS student_enrolled
      FROM submissions s JOIN assignments a ON a.id=s.assignment_id
      WHERE s.id=$1`, [submissionId,request.authUser?.id])
    const submission = result.rows[0]
    if (!submission) throw new NotFoundException('Assignment submission not found.')

    const roles = request.authUser?.roles || []
    const isAdmin = roles.some(role => /^(Admin|Administrator)$/i.test(role))
    const isStudent = roles.some(role => /^Student$/i.test(role))
    const isTeacher = roles.some(role => /^Teacher$/i.test(role))
    if (isStudent && (submission.student_id !== request.authUser?.id || !submission.student_enrolled)) {
      throw new ForbiddenException('You cannot access this submission.')
    }
    if (isTeacher) {
      const assigned = await this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [submission.course_id,request.authUser?.id])
      if (!assigned.rows.length) throw new ForbiddenException('You cannot access this submission.')
    }
    if (!isAdmin && !isStudent && !isTeacher) throw new ForbiddenException('You cannot access this submission.')

    const storageKey = String(submission.storage_key || '')
    if (!storageKey.startsWith('uploads/submissions/')) throw new NotFoundException('Uploaded assignment file not found.')
    const directory = resolve(process.cwd(), 'uploads', 'submissions')
    const filePath = resolve(directory, basename(storageKey))
    if (!filePath.startsWith(`${directory}${sep}`) || !existsSync(filePath)) {
      throw new NotFoundException('Uploaded assignment file not found.')
    }
    const downloadName = String(submission.original_name || 'submission').replace(/["\r\n]/g, '_')
    return new StreamableFile(createReadStream(filePath), {
      type: submission.mime_type || 'application/octet-stream',
      disposition: `attachment; filename="${downloadName}"`,
    })
  }

  @Get('student/quizzes')
  @Roles('Student')
  async studentQuizzes(@Req() request: AuthenticatedRequest) {
    return (await this.db.query(`
      SELECT q.*,c.code AS course_code,c.title AS course_title,
        qa.id AS attempt_id,qa.status AS attempt_status,qa.score,qa.submitted_at
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN quizzes q ON q.course_id=c.id
      LEFT JOIN quiz_attempts qa ON qa.quiz_id=q.id AND qa.student_id=$1
      WHERE e.student_id=$1 AND e.status='ACTIVE' AND q.published_at IS NOT NULL
      ORDER BY q.starts_at DESC`, [request.authUser?.id])).rows
  }

  @Post('student/quizzes/:quizId/attempt')
  @Roles('Student')
  async studentQuizAttempt(@Req() request: AuthenticatedRequest, @Param('quizId') quizId: string) {
    const quiz = await this.db.query(`
      SELECT q.* FROM quizzes q
      JOIN enrollments e ON e.course_id=q.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE q.id=$2 AND q.published_at IS NOT NULL
        AND CURRENT_TIMESTAMP BETWEEN q.starts_at AND q.ends_at`, [request.authUser?.id,quizId])
    if (!quiz.rows[0]) throw new ForbiddenException('Quiz is not available for your account or schedule.')
    const existing = await this.db.query(`SELECT * FROM quiz_attempts WHERE quiz_id=$1 AND student_id=$2`, [quizId,request.authUser?.id])
    if (existing.rows[0]?.status !== 'IN_PROGRESS') {
      if (existing.rows[0]) throw new BadRequestException('You have already submitted this quiz.')
    }
    const r = existing.rows[0]
      ? existing.rows[0]
      : (await this.db.query(`INSERT INTO quiz_attempts(quiz_id,student_id,status) VALUES ($1,$2,'IN_PROGRESS') RETURNING *`, [quizId,request.authUser?.id])).rows[0]
    const questions = await this.db.query(`SELECT id,prompt,options,marks,question_type FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order`, [quizId])
    return { attempt: r, questions: questions.rows }
  }

  @Post('student/quiz-attempts/:attemptId/submit')
  @Roles('Student')
  async studentSubmitQuiz(@Req() request: AuthenticatedRequest, @Param('attemptId') attemptId: string,
    @Body() body: { answers?: Record<string,string> }) {
    const attempt = await this.db.query(`
      SELECT qa.*,q.course_id,q.maximum_score FROM quiz_attempts qa JOIN quizzes q ON q.id=qa.quiz_id
      JOIN enrollments e ON e.course_id=q.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      WHERE qa.id=$2 AND qa.student_id=$1 AND qa.status='IN_PROGRESS'`, [request.authUser?.id,attemptId])
    if (!attempt.rows[0]) throw new ForbiddenException('Quiz attempt is not available.')
    const questions = await this.db.query(`SELECT id,correct_answer,marks,question_type FROM quiz_questions WHERE quiz_id=$1`, [attempt.rows[0].quiz_id])
    let score = 0
    for (const question of questions.rows) {
      const answer = String(body.answers?.[question.id] || '').trim().toLowerCase()
      if (answer && answer === String(question.correct_answer || '').trim().toLowerCase()) score += Number(question.marks)
    }
    score = Math.min(score, Number(attempt.rows[0].maximum_score))
    const r = await this.db.query(`
      UPDATE quiz_attempts SET answers=$1,score=$2,status='GRADED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP
      WHERE id=$3 RETURNING *`, [body.answers || {},score,attemptId])
    const percentage = attempt.rows[0].maximum_score > 0 ? score / Number(attempt.rows[0].maximum_score) * 100 : 0
    return { ...r.rows[0], percentage: Math.round(percentage * 100) / 100 }
  }
  @Get('courses/:courseId/assignments') assignments(@Param('courseId') courseId: string) {
    return this.db.query('SELECT * FROM assignments WHERE course_id=$1 ORDER BY deadline_at DESC', [courseId]).then(r => r.rows)
  }
  @Post('courses/:courseId/assignments')
  @Roles('Teacher', 'Admin', 'Administrator')
  async createAssignment(@Param('courseId') courseId: string, @Body() b: { creatorId: string; title: string; instructions?: string; deadlineAt: string; maximumScore: number }) {
    if (!b.creatorId || !b.title?.trim() || !b.deadlineAt || !(Number(b.maximumScore) > 0)) throw new BadRequestException('Assignment details are required.')
    const r = await this.db.query(`INSERT INTO assignments(course_id,creator_id,title,instructions,deadline_at,maximum_score)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [courseId,b.creatorId,b.title.trim(),b.instructions || '',b.deadlineAt,b.maximumScore])
    return r.rows[0]
  }
  @Post('assignments/:assignmentId/publish')
  @Roles('Teacher', 'Admin', 'Administrator')
  publishAssignment(@Param('assignmentId') id: string) {
    return this.db.query('UPDATE assignments SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0])
  }
  @Post('assignments/:assignmentId/submissions')
  @Roles('Student')
  async submit(@Req() request: AuthenticatedRequest, @Param('assignmentId') id: string, @Body() body: { storageKey?: string }) {
    return this.studentSubmit(request, id, body)
  }
  @Get('assignments/:assignmentId/submissions')
  @Roles('Teacher', 'Admin', 'Administrator')
  submissions(@Param('assignmentId') id: string) {
    return this.db.query(`SELECT s.*,u.email,u.display_name FROM submissions s JOIN users u ON u.id=s.student_id WHERE s.assignment_id=$1`, [id]).then(r => r.rows)
  }
  @Patch('submissions/:submissionId/grade')
  @Roles('Teacher', 'Admin', 'Administrator')
  async grade(@Param('submissionId') id: string, @Body() b: { score: number; feedback?: string }) {
    const r = await this.db.query(`UPDATE submissions SET score=$1,feedback=$2,status='GRADED',updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *`, [b.score,b.feedback || '',id])
    return r.rows[0]
  }
  @Get('courses/:courseId/quizzes') quizzes(@Param('courseId') courseId: string) {
    return this.db.query('SELECT * FROM quizzes WHERE course_id=$1 ORDER BY starts_at DESC', [courseId]).then(r => r.rows)
  }
  @Post('quizzes/:quizId/publish')
  @Roles('Teacher', 'Admin', 'Administrator')
  publishQuiz(@Param('quizId') id: string) {
    return this.db.query('UPDATE quizzes SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0])
  }
  @Get('quizzes/:quizId/questions')
  questions(@Param('quizId') quizId: string) {
    return this.db.query(`SELECT id,prompt,options,marks,question_type
      FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order`, [quizId]).then(r => r.rows)
  }
  @Post('courses/:courseId/quizzes')
  @Roles('Teacher', 'Admin', 'Administrator')
  async createQuiz(@Param('courseId') courseId: string, @Body() b: { creatorId: string; title: string; settings?: object; startsAt: string; endsAt: string; maximumScore: number }) {
    const r = await this.db.query(`INSERT INTO quizzes(course_id,creator_id,title,settings,starts_at,ends_at,maximum_score)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [courseId,b.creatorId,b.title,b.settings || {},b.startsAt,b.endsAt,b.maximumScore])
    return r.rows[0]
  }
  @Post('quizzes/:quizId/attempts')
  @Roles('Student')
  async attempt(@Param('quizId') quizId: string, @Body() b: { studentId: string }) {
    const r = await this.db.query(`INSERT INTO quiz_attempts(quiz_id,student_id,status) VALUES ($1,$2,'IN_PROGRESS') RETURNING *`, [quizId,b.studentId])
    return r.rows[0]
  }
  @Post('attempts/:attemptId/submit')
  @Roles('Student')
  async submitQuiz(@Param('attemptId') attemptId: string, @Body() b: { answers?: object; score?: number }) {
    const attempt = await this.db.query('SELECT quiz_id FROM quiz_attempts WHERE id=$1', [attemptId])
    if (!attempt.rows.length) throw new BadRequestException('Quiz attempt not found.')
    const questions = await this.db.query('SELECT id,prompt,correct_answer,marks,question_type FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order', [attempt.rows[0].quiz_id])
    const answers = b.answers && typeof b.answers === 'object' ? b.answers as Record<string, string> : {}
    let score = 0
    for (const question of questions.rows) {
      const studentAnswer = String(answers[question.id] || '').trim()
      const expectedAnswer = String(question.correct_answer || '').trim()
      const matches = question.question_type === 'MCQ'
        ? studentAnswer.toLocaleLowerCase() === expectedAnswer.toLocaleLowerCase()
        : studentAnswer.toLocaleLowerCase() === expectedAnswer.toLocaleLowerCase()
      if (matches) score += Number(question.marks)
    }
    const quiz = await this.db.query('SELECT maximum_score FROM quizzes WHERE id=$1', [attempt.rows[0].quiz_id])
    const totalScore = Math.min(score, Number(quiz.rows[0]?.maximum_score || score))
    const percentage = quiz.rows[0]?.maximum_score > 0 ? Math.round(totalScore / Number(quiz.rows[0].maximum_score) * 10000) / 100 : 0
    const r = await this.db.query(`UPDATE quiz_attempts SET answers=$1,score=$2,status='GRADED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *`,
      [answers,totalScore,attemptId])
    return { ...r.rows[0], maximumScore: Number(quiz.rows[0]?.maximum_score || totalScore), percentage, resultVisibleSeconds: 0, result: percentage >= 50 ? 'PASS' : 'FAIL' }
  }
}
