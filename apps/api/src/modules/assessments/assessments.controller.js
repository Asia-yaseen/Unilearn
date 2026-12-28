"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentsController = void 0;
var common_1 = require("@nestjs/common");
var auth_decorators_1 = require("../../auth/auth.decorators");
var AssessmentsController = function () {
    var _classDecorators = [(0, common_1.Controller)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _studentAssignments_decorators;
    var _studentSubmit_decorators;
    var _studentQuizzes_decorators;
    var _studentQuizAttempt_decorators;
    var _studentSubmitQuiz_decorators;
    var _assignments_decorators;
    var _createAssignment_decorators;
    var _publishAssignment_decorators;
    var _submit_decorators;
    var _submissions_decorators;
    var _grade_decorators;
    var _quizzes_decorators;
    var _publishQuiz_decorators;
    var _questions_decorators;
    var _createQuiz_decorators;
    var _attempt_decorators;
    var _submitQuiz_decorators;
    var AssessmentsController = _classThis = /** @class */ (function () {
        function AssessmentsController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        AssessmentsController_1.prototype.studentAssignments = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT a.*,c.code AS course_code,c.title AS course_title,\n        s.id AS submission_id,s.status AS submission_status,s.score,s.feedback,s.submitted_at\n      FROM enrollments e\n      JOIN courses c ON c.id=e.course_id\n      JOIN assignments a ON a.course_id=c.id\n      LEFT JOIN submissions s ON s.assignment_id=a.id AND s.student_id=$1\n      WHERE e.student_id=$1 AND e.status='ACTIVE' AND a.published_at IS NOT NULL\n      ORDER BY a.deadline_at ASC", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1: return [2 /*return*/, (_b.sent()).rows];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.studentSubmit = function (request, id, body) {
            return __awaiter(this, void 0, void 0, function () {
                var assignment, r;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT a.*,e.student_id\n      FROM assignments a\n      JOIN enrollments e ON e.course_id=a.course_id AND e.student_id=$1 AND e.status='ACTIVE'\n      WHERE a.id=$2 AND a.published_at IS NOT NULL", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id, id])];
                        case 1:
                            assignment = _c.sent();
                            if (!assignment.rows[0])
                                throw new common_1.ForbiddenException('Assignment is not available for your account.');
                            if (new Date() > new Date(assignment.rows[0].deadline_at) && assignment.rows[0].submission_policy === 'ON_TIME_ONLY') {
                                throw new common_1.BadRequestException('The assignment deadline has passed.');
                            }
                            return [4 /*yield*/, this.db.query("\n      INSERT INTO submissions(assignment_id,student_id,storage_key,status,submitted_at)\n      VALUES ($1,$2,$3,'SUBMITTED',CURRENT_TIMESTAMP)\n      ON CONFLICT (assignment_id,student_id) DO UPDATE\n      SET storage_key=EXCLUDED.storage_key,status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP\n      RETURNING *", [id, (_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id, body.storageKey || null])];
                        case 2:
                            r = _c.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.studentQuizzes = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT q.*,c.code AS course_code,c.title AS course_title,\n        qa.id AS attempt_id,qa.status AS attempt_status,qa.score,qa.submitted_at\n      FROM enrollments e\n      JOIN courses c ON c.id=e.course_id\n      JOIN quizzes q ON q.course_id=c.id\n      LEFT JOIN quiz_attempts qa ON qa.quiz_id=q.id AND qa.student_id=$1\n      WHERE e.student_id=$1 AND e.status='ACTIVE' AND q.published_at IS NOT NULL\n      ORDER BY q.starts_at DESC", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1: return [2 /*return*/, (_b.sent()).rows];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.studentQuizAttempt = function (request, quizId) {
            return __awaiter(this, void 0, void 0, function () {
                var quiz, existing, r, _a, questions;
                var _b, _c, _d, _e;
                return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT q.* FROM quizzes q\n      JOIN enrollments e ON e.course_id=q.course_id AND e.student_id=$1 AND e.status='ACTIVE'\n      WHERE q.id=$2 AND q.published_at IS NOT NULL\n        AND CURRENT_TIMESTAMP BETWEEN q.starts_at AND q.ends_at", [(_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id, quizId])];
                        case 1:
                            quiz = _f.sent();
                            if (!quiz.rows[0])
                                throw new common_1.ForbiddenException('Quiz is not available for your account or schedule.');
                            return [4 /*yield*/, this.db.query("SELECT * FROM quiz_attempts WHERE quiz_id=$1 AND student_id=$2", [quizId, (_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id])];
                        case 2:
                            existing = _f.sent();
                            if (((_d = existing.rows[0]) === null || _d === void 0 ? void 0 : _d.status) !== 'IN_PROGRESS') {
                                if (existing.rows[0])
                                    throw new common_1.BadRequestException('You have already submitted this quiz.');
                            }
                            if (!existing.rows[0]) return [3 /*break*/, 3];
                            _a = existing.rows[0];
                            return [3 /*break*/, 5];
                        case 3: return [4 /*yield*/, this.db.query("INSERT INTO quiz_attempts(quiz_id,student_id,status) VALUES ($1,$2,'IN_PROGRESS') RETURNING *", [quizId, (_e = request.authUser) === null || _e === void 0 ? void 0 : _e.id])];
                        case 4:
                            _a = (_f.sent()).rows[0];
                            _f.label = 5;
                        case 5:
                            r = _a;
                            return [4 /*yield*/, this.db.query("SELECT id,prompt,options,marks,question_type FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order", [quizId])];
                        case 6:
                            questions = _f.sent();
                            return [2 /*return*/, { attempt: r, questions: questions.rows }];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.studentSubmitQuiz = function (request, attemptId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var attempt, questions, score, _i, _a, question, answer, r, percentage;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT qa.*,q.course_id,q.maximum_score FROM quiz_attempts qa JOIN quizzes q ON q.id=qa.quiz_id\n      JOIN enrollments e ON e.course_id=q.course_id AND e.student_id=$1 AND e.status='ACTIVE'\n      WHERE qa.id=$2 AND qa.student_id=$1 AND qa.status='IN_PROGRESS'", [(_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id, attemptId])];
                        case 1:
                            attempt = _d.sent();
                            if (!attempt.rows[0])
                                throw new common_1.ForbiddenException('Quiz attempt is not available.');
                            return [4 /*yield*/, this.db.query("SELECT id,correct_answer,marks,question_type FROM quiz_questions WHERE quiz_id=$1", [attempt.rows[0].quiz_id])];
                        case 2:
                            questions = _d.sent();
                            score = 0;
                            for (_i = 0, _a = questions.rows; _i < _a.length; _i++) {
                                question = _a[_i];
                                answer = String(((_c = body.answers) === null || _c === void 0 ? void 0 : _c[question.id]) || '').trim().toLowerCase();
                                if (answer && answer === String(question.correct_answer || '').trim().toLowerCase())
                                    score += Number(question.marks);
                            }
                            score = Math.min(score, Number(attempt.rows[0].maximum_score));
                            return [4 /*yield*/, this.db.query("\n      UPDATE quiz_attempts SET answers=$1,score=$2,status='GRADED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP\n      WHERE id=$3 RETURNING *", [body.answers || {}, score, attemptId])];
                        case 3:
                            r = _d.sent();
                            percentage = attempt.rows[0].maximum_score > 0 ? score / Number(attempt.rows[0].maximum_score) * 100 : 0;
                            return [2 /*return*/, __assign(__assign({}, r.rows[0]), { percentage: Math.round(percentage * 100) / 100 })];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.assignments = function (courseId) {
            return this.db.query('SELECT * FROM assignments WHERE course_id=$1 ORDER BY deadline_at DESC', [courseId]).then(function (r) { return r.rows; });
        };
        AssessmentsController_1.prototype.createAssignment = function (courseId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!b.creatorId || !((_a = b.title) === null || _a === void 0 ? void 0 : _a.trim()) || !b.deadlineAt || !(Number(b.maximumScore) > 0))
                                throw new common_1.BadRequestException('Assignment details are required.');
                            return [4 /*yield*/, this.db.query("INSERT INTO assignments(course_id,creator_id,title,instructions,deadline_at,maximum_score)\n      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *", [courseId, b.creatorId, b.title.trim(), b.instructions || '', b.deadlineAt, b.maximumScore])];
                        case 1:
                            r = _b.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.publishAssignment = function (id) {
            return this.db.query('UPDATE assignments SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(function (r) { return r.rows[0]; });
        };
        AssessmentsController_1.prototype.submit = function (id, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("INSERT INTO submissions(assignment_id,student_id,storage_key,status,submitted_at)\n      VALUES ($1,$2,$3,'SUBMITTED',CURRENT_TIMESTAMP)\n      ON CONFLICT (assignment_id,student_id) DO UPDATE SET storage_key=EXCLUDED.storage_key,status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP RETURNING *", [id, b.studentId, b.storageKey || null])];
                        case 1:
                            r = _a.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.submissions = function (id) {
            return this.db.query("SELECT s.*,u.email,u.display_name FROM submissions s JOIN users u ON u.id=s.student_id WHERE s.assignment_id=$1", [id]).then(function (r) { return r.rows; });
        };
        AssessmentsController_1.prototype.grade = function (id, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("UPDATE submissions SET score=$1,feedback=$2,status='GRADED',updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *", [b.score, b.feedback || '', id])];
                        case 1:
                            r = _a.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.quizzes = function (courseId) {
            return this.db.query('SELECT * FROM quizzes WHERE course_id=$1 ORDER BY starts_at DESC', [courseId]).then(function (r) { return r.rows; });
        };
        AssessmentsController_1.prototype.publishQuiz = function (id) {
            return this.db.query('UPDATE quizzes SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(function (r) { return r.rows[0]; });
        };
        AssessmentsController_1.prototype.questions = function (quizId) {
            return this.db.query("SELECT id,prompt,options,marks,question_type\n      FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order", [quizId]).then(function (r) { return r.rows; });
        };
        AssessmentsController_1.prototype.createQuiz = function (courseId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("INSERT INTO quizzes(course_id,creator_id,title,settings,starts_at,ends_at,maximum_score)\n      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *", [courseId, b.creatorId, b.title, b.settings || {}, b.startsAt, b.endsAt, b.maximumScore])];
                        case 1:
                            r = _a.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.attempt = function (quizId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("INSERT INTO quiz_attempts(quiz_id,student_id,status) VALUES ($1,$2,'IN_PROGRESS') RETURNING *", [quizId, b.studentId])];
                        case 1:
                            r = _a.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        AssessmentsController_1.prototype.submitQuiz = function (attemptId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var attempt, questions, answers, score, _i, _a, question, studentAnswer, expectedAnswer, matches, quiz, totalScore, percentage, r;
                var _b, _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0: return [4 /*yield*/, this.db.query('SELECT quiz_id FROM quiz_attempts WHERE id=$1', [attemptId])];
                        case 1:
                            attempt = _e.sent();
                            if (!attempt.rows.length)
                                throw new common_1.BadRequestException('Quiz attempt not found.');
                            return [4 /*yield*/, this.db.query('SELECT id,prompt,correct_answer,marks,question_type FROM quiz_questions WHERE quiz_id=$1 ORDER BY sort_order', [attempt.rows[0].quiz_id])];
                        case 2:
                            questions = _e.sent();
                            answers = b.answers && typeof b.answers === 'object' ? b.answers : {};
                            score = 0;
                            for (_i = 0, _a = questions.rows; _i < _a.length; _i++) {
                                question = _a[_i];
                                studentAnswer = String(answers[question.id] || '').trim();
                                expectedAnswer = String(question.correct_answer || '').trim();
                                matches = question.question_type === 'MCQ'
                                    ? studentAnswer.toLocaleLowerCase() === expectedAnswer.toLocaleLowerCase()
                                    : studentAnswer.toLocaleLowerCase() === expectedAnswer.toLocaleLowerCase();
                                if (matches)
                                    score += Number(question.marks);
                            }
                            return [4 /*yield*/, this.db.query('SELECT maximum_score FROM quizzes WHERE id=$1', [attempt.rows[0].quiz_id])];
                        case 3:
                            quiz = _e.sent();
                            totalScore = Math.min(score, Number(((_b = quiz.rows[0]) === null || _b === void 0 ? void 0 : _b.maximum_score) || score));
                            percentage = ((_c = quiz.rows[0]) === null || _c === void 0 ? void 0 : _c.maximum_score) > 0 ? Math.round(totalScore / Number(quiz.rows[0].maximum_score) * 10000) / 100 : 0;
                            return [4 /*yield*/, this.db.query("UPDATE quiz_attempts SET answers=$1,score=$2,status='GRADED',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *", [answers, totalScore, attemptId])];
                        case 4:
                            r = _e.sent();
                            return [2 /*return*/, __assign(__assign({}, r.rows[0]), { maximumScore: Number(((_d = quiz.rows[0]) === null || _d === void 0 ? void 0 : _d.maximum_score) || totalScore), percentage: percentage, resultVisibleSeconds: 0, result: percentage >= 50 ? 'PASS' : 'FAIL' })];
                    }
                });
            });
        };
        return AssessmentsController_1;
    }());
    __setFunctionName(_classThis, "AssessmentsController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _studentAssignments_decorators = [(0, common_1.Get)('student/assignments'), (0, auth_decorators_1.Roles)('Student')];
        _studentSubmit_decorators = [(0, common_1.Post)('student/assignments/:assignmentId/submissions'), (0, auth_decorators_1.Roles)('Student')];
        _studentQuizzes_decorators = [(0, common_1.Get)('student/quizzes'), (0, auth_decorators_1.Roles)('Student')];
        _studentQuizAttempt_decorators = [(0, common_1.Post)('student/quizzes/:quizId/attempt'), (0, auth_decorators_1.Roles)('Student')];
        _studentSubmitQuiz_decorators = [(0, common_1.Post)('student/quiz-attempts/:attemptId/submit'), (0, auth_decorators_1.Roles)('Student')];
        _assignments_decorators = [(0, common_1.Get)('courses/:courseId/assignments')];
        _createAssignment_decorators = [(0, common_1.Post)('courses/:courseId/assignments'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _publishAssignment_decorators = [(0, common_1.Post)('assignments/:assignmentId/publish'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _submit_decorators = [(0, common_1.Post)('assignments/:assignmentId/submissions'), (0, auth_decorators_1.Roles)('Student')];
        _submissions_decorators = [(0, common_1.Get)('assignments/:assignmentId/submissions'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _grade_decorators = [(0, common_1.Patch)('submissions/:submissionId/grade'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _quizzes_decorators = [(0, common_1.Get)('courses/:courseId/quizzes')];
        _publishQuiz_decorators = [(0, common_1.Post)('quizzes/:quizId/publish'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _questions_decorators = [(0, common_1.Get)('quizzes/:quizId/questions')];
        _createQuiz_decorators = [(0, common_1.Post)('courses/:courseId/quizzes'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _attempt_decorators = [(0, common_1.Post)('quizzes/:quizId/attempts'), (0, auth_decorators_1.Roles)('Student')];
        _submitQuiz_decorators = [(0, common_1.Post)('attempts/:attemptId/submit'), (0, auth_decorators_1.Roles)('Student')];
        __esDecorate(_classThis, null, _studentAssignments_decorators, { kind: "method", name: "studentAssignments", static: false, private: false, access: { has: function (obj) { return "studentAssignments" in obj; }, get: function (obj) { return obj.studentAssignments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _studentSubmit_decorators, { kind: "method", name: "studentSubmit", static: false, private: false, access: { has: function (obj) { return "studentSubmit" in obj; }, get: function (obj) { return obj.studentSubmit; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _studentQuizzes_decorators, { kind: "method", name: "studentQuizzes", static: false, private: false, access: { has: function (obj) { return "studentQuizzes" in obj; }, get: function (obj) { return obj.studentQuizzes; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _studentQuizAttempt_decorators, { kind: "method", name: "studentQuizAttempt", static: false, private: false, access: { has: function (obj) { return "studentQuizAttempt" in obj; }, get: function (obj) { return obj.studentQuizAttempt; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _studentSubmitQuiz_decorators, { kind: "method", name: "studentSubmitQuiz", static: false, private: false, access: { has: function (obj) { return "studentSubmitQuiz" in obj; }, get: function (obj) { return obj.studentSubmitQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _assignments_decorators, { kind: "method", name: "assignments", static: false, private: false, access: { has: function (obj) { return "assignments" in obj; }, get: function (obj) { return obj.assignments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createAssignment_decorators, { kind: "method", name: "createAssignment", static: false, private: false, access: { has: function (obj) { return "createAssignment" in obj; }, get: function (obj) { return obj.createAssignment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _publishAssignment_decorators, { kind: "method", name: "publishAssignment", static: false, private: false, access: { has: function (obj) { return "publishAssignment" in obj; }, get: function (obj) { return obj.publishAssignment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _submit_decorators, { kind: "method", name: "submit", static: false, private: false, access: { has: function (obj) { return "submit" in obj; }, get: function (obj) { return obj.submit; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _submissions_decorators, { kind: "method", name: "submissions", static: false, private: false, access: { has: function (obj) { return "submissions" in obj; }, get: function (obj) { return obj.submissions; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _grade_decorators, { kind: "method", name: "grade", static: false, private: false, access: { has: function (obj) { return "grade" in obj; }, get: function (obj) { return obj.grade; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _quizzes_decorators, { kind: "method", name: "quizzes", static: false, private: false, access: { has: function (obj) { return "quizzes" in obj; }, get: function (obj) { return obj.quizzes; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _publishQuiz_decorators, { kind: "method", name: "publishQuiz", static: false, private: false, access: { has: function (obj) { return "publishQuiz" in obj; }, get: function (obj) { return obj.publishQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _questions_decorators, { kind: "method", name: "questions", static: false, private: false, access: { has: function (obj) { return "questions" in obj; }, get: function (obj) { return obj.questions; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createQuiz_decorators, { kind: "method", name: "createQuiz", static: false, private: false, access: { has: function (obj) { return "createQuiz" in obj; }, get: function (obj) { return obj.createQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _attempt_decorators, { kind: "method", name: "attempt", static: false, private: false, access: { has: function (obj) { return "attempt" in obj; }, get: function (obj) { return obj.attempt; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _submitQuiz_decorators, { kind: "method", name: "submitQuiz", static: false, private: false, access: { has: function (obj) { return "submitQuiz" in obj; }, get: function (obj) { return obj.submitQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AssessmentsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AssessmentsController = _classThis;
}();
exports.AssessmentsController = AssessmentsController;
