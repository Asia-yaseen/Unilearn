"use strict";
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
exports.RecordsController = void 0;
var common_1 = require("@nestjs/common");
var auth_decorators_1 = require("../../auth/auth.decorators");
var RecordsController = function () {
    var _classDecorators = [(0, common_1.Controller)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _studentAttendance_decorators;
    var _studentResults_decorators;
    var _attendanceReports_decorators;
    var _resultsReports_decorators;
    var _sessions_decorators;
    var _createSession_decorators;
    var _saveAttendance_decorators;
    var _attendance_decorators;
    var _results_decorators;
    var _createResult_decorators;
    var _correctResult_decorators;
    var _progress_decorators;
    var RecordsController = _classThis = /** @class */ (function () {
        function RecordsController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        RecordsController_1.prototype.studentAttendance = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT c.id AS course_id,c.code,c.title,\n        s.id AS session_id,s.session_at,s.topic,ar.status\n      FROM enrollments e\n      JOIN courses c ON c.id=e.course_id\n      JOIN attendance_sessions s ON s.course_id=c.id\n      JOIN attendance_records ar ON ar.session_id=s.id AND ar.student_id=$1\n      WHERE e.student_id=$1 AND e.status='ACTIVE'\n      ORDER BY s.session_at DESC", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1: return [2 /*return*/, (_b.sent()).rows];
                    }
                });
            });
        };
        RecordsController_1.prototype.studentResults = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT r.*,c.code,c.title FROM results r\n      JOIN enrollments e ON e.course_id=r.course_id AND e.student_id=$1 AND e.status='ACTIVE'\n      JOIN courses c ON c.id=r.course_id\n      WHERE r.student_id=$1 AND r.published_at IS NOT NULL\n      ORDER BY r.published_at DESC", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1: return [2 /*return*/, (_b.sent()).rows];
                    }
                });
            });
        };
        RecordsController_1.prototype.attendanceReports = function () {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT c.id,c.code,c.title,d.name AS department_name,\n        count(DISTINCT s.id)::int AS session_count,\n        count(ar.id)::int AS record_count,\n        round(100.0 * count(ar.id) FILTER (WHERE ar.status IN ('PRESENT','LATE')) / NULLIF(count(ar.id),0),1)::float AS attendance_rate\n      FROM courses c\n      LEFT JOIN departments d ON d.id=c.department_id\n      LEFT JOIN attendance_sessions s ON s.course_id=c.id\n      LEFT JOIN attendance_records ar ON ar.session_id=s.id\n      GROUP BY c.id,c.code,c.title,d.name\n      ORDER BY c.title")];
                        case 1:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        RecordsController_1.prototype.resultsReports = function () {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT c.id,c.code,c.title,d.name AS department_name,\n        count(r.id)::int AS published_results,\n        coalesce(round(avg(r.score / NULLIF(r.maximum_score,0) * 100),1),0)::float AS average_percentage,\n        coalesce(round(max(r.score / NULLIF(r.maximum_score,0) * 100),1),0)::float AS highest_percentage\n      FROM courses c\n      LEFT JOIN departments d ON d.id=c.department_id\n      LEFT JOIN results r ON r.course_id=c.id AND r.published_at IS NOT NULL\n      GROUP BY c.id,c.code,c.title,d.name\n      ORDER BY c.title")];
                        case 1:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        RecordsController_1.prototype.sessions = function (courseId) {
            return this.db.query('SELECT * FROM attendance_sessions WHERE course_id=$1 ORDER BY session_at DESC', [courseId]).then(function (r) { return r.rows; });
        };
        RecordsController_1.prototype.createSession = function (courseId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!b.teacherId || !b.sessionAt)
                                throw new common_1.BadRequestException('Teacher and session time are required.');
                            return [4 /*yield*/, this.db.query("INSERT INTO attendance_sessions(course_id,teacher_id,session_at,topic) VALUES ($1,$2,$3,$4) RETURNING *", [courseId, b.teacherId, b.sessionAt, b.topic || ''])];
                        case 1:
                            r = _a.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        RecordsController_1.prototype.saveAttendance = function (sessionId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var client, _i, _a, record, error_1;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.connect()];
                        case 1:
                            client = _b.sent();
                            _b.label = 2;
                        case 2:
                            _b.trys.push([2, 9, 11, 12]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _b.sent();
                            _i = 0, _a = b.records || [];
                            _b.label = 4;
                        case 4:
                            if (!(_i < _a.length)) return [3 /*break*/, 7];
                            record = _a[_i];
                            return [4 /*yield*/, client.query("INSERT INTO attendance_records(session_id,student_id,status,recorded_by)\n          VALUES ($1,$2,$3,$4)\n          ON CONFLICT (session_id,student_id) DO UPDATE SET status=EXCLUDED.status,recorded_by=EXCLUDED.recorded_by,updated_at=CURRENT_TIMESTAMP", [sessionId, record.studentId, record.status, b.recordedBy])];
                        case 5:
                            _b.sent();
                            _b.label = 6;
                        case 6:
                            _i++;
                            return [3 /*break*/, 4];
                        case 7: return [4 /*yield*/, client.query('COMMIT')];
                        case 8:
                            _b.sent();
                            return [2 /*return*/, this.db.query('SELECT * FROM attendance_records WHERE session_id=$1', [sessionId]).then(function (r) { return r.rows; })];
                        case 9:
                            error_1 = _b.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 10:
                            _b.sent();
                            throw error_1;
                        case 11:
                            client.release();
                            return [7 /*endfinally*/];
                        case 12: return [2 /*return*/];
                    }
                });
            });
        };
        RecordsController_1.prototype.attendance = function (courseId) {
            return this.db.query("SELECT ar.*, a.session_at,a.topic FROM attendance_records ar JOIN attendance_sessions a ON a.id=ar.session_id WHERE a.course_id=$1 ORDER BY a.session_at DESC", [courseId]).then(function (r) { return r.rows; });
        };
        RecordsController_1.prototype.results = function (courseId) {
            return this.db.query("SELECT r.*,u.email,u.display_name FROM results r JOIN users u ON u.id=r.student_id WHERE r.course_id=$1 ORDER BY r.created_at DESC", [courseId]).then(function (r) { return r.rows; });
        };
        RecordsController_1.prototype.createResult = function (courseId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var client, r, error_2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!b.studentId || !b.activityType)
                                throw new common_1.BadRequestException('Student and assessment type are required.');
                            if (!Number.isFinite(Number(b.score)) || !Number.isFinite(Number(b.maximumScore)) || Number(b.maximumScore) <= 0 || Number(b.score) < 0 || Number(b.score) > Number(b.maximumScore)) {
                                throw new common_1.BadRequestException('Score must be between zero and maximum marks.');
                            }
                            return [4 /*yield*/, this.db.connect()];
                        case 1:
                            client = _a.sent();
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 7, 9, 10]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _a.sent();
                            return [4 /*yield*/, client.query("INSERT INTO results(course_id,student_id,activity_type,activity_id,score,maximum_score,published_at)\n        VALUES ($1,$2,$3,COALESCE($4, gen_random_uuid()),$5,$6,CURRENT_TIMESTAMP) RETURNING *", [courseId, b.studentId, b.activityType, b.activityId || null, b.score, b.maximumScore])];
                        case 4:
                            r = _a.sent();
                            return [4 /*yield*/, client.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES ($1,'RESULT_PUBLISHED','result',$2,$3)", [b.actorId || null, r.rows[0].id, { score: b.score }])];
                        case 5:
                            _a.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 6:
                            _a.sent();
                            return [2 /*return*/, r.rows[0]];
                        case 7:
                            error_2 = _a.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 8:
                            _a.sent();
                            throw error_2;
                        case 9:
                            client.release();
                            return [7 /*endfinally*/];
                        case 10: return [2 /*return*/];
                    }
                });
            });
        };
        RecordsController_1.prototype.correctResult = function (id, b) {
            return __awaiter(this, void 0, void 0, function () {
                var client, r, error_3;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.connect()];
                        case 1:
                            client = _a.sent();
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 7, 9, 10]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _a.sent();
                            return [4 /*yield*/, client.query('UPDATE results SET score=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *', [b.score, id])];
                        case 4:
                            r = _a.sent();
                            return [4 /*yield*/, client.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES ($1,'RESULT_CORRECTED','result',$2,$3)", [b.actorId || null, id, { score: b.score }])];
                        case 5:
                            _a.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 6:
                            _a.sent();
                            return [2 /*return*/, r.rows[0]];
                        case 7:
                            error_3 = _a.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 8:
                            _a.sent();
                            throw error_3;
                        case 9:
                            client.release();
                            return [7 /*endfinally*/];
                        case 10: return [2 /*return*/];
                    }
                });
            });
        };
        RecordsController_1.prototype.progress = function (studentId, request) {
            return __awaiter(this, void 0, void 0, function () {
                var user, isStaff, _a, results, attendance;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            user = request.authUser;
                            isStaff = (_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.some(function (role) { return /^(Admin|Administrator|Teacher)$/i.test(role); });
                            if (!isStaff && (user === null || user === void 0 ? void 0 : user.id) !== studentId) {
                                throw new common_1.ForbiddenException('You cannot access another student progress report.');
                            }
                            return [4 /*yield*/, Promise.all([
                                    this.db.query("SELECT r.*, c.code,c.title FROM results r JOIN courses c ON c.id=r.course_id WHERE r.student_id=$1 AND r.published_at IS NOT NULL", [studentId]),
                                    this.db.query("SELECT ar.status,count(*)::int AS count FROM attendance_records ar WHERE ar.student_id=$1 GROUP BY ar.status", [studentId]),
                                ])];
                        case 1:
                            _a = _c.sent(), results = _a[0], attendance = _a[1];
                            return [2 /*return*/, { studentId: studentId, results: results.rows, attendance: attendance.rows }];
                    }
                });
            });
        };
        return RecordsController_1;
    }());
    __setFunctionName(_classThis, "RecordsController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _studentAttendance_decorators = [(0, common_1.Get)('student/attendance'), (0, auth_decorators_1.Roles)('Student')];
        _studentResults_decorators = [(0, common_1.Get)('student/results'), (0, auth_decorators_1.Roles)('Student')];
        _attendanceReports_decorators = [(0, common_1.Get)('admin/attendance-reports'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _resultsReports_decorators = [(0, common_1.Get)('admin/results-reports'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _sessions_decorators = [(0, common_1.Get)('courses/:courseId/attendance-sessions')];
        _createSession_decorators = [(0, common_1.Post)('courses/:courseId/attendance-sessions'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _saveAttendance_decorators = [(0, common_1.Put)('attendance-sessions/:sessionId/records'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _attendance_decorators = [(0, common_1.Get)('courses/:courseId/attendance')];
        _results_decorators = [(0, common_1.Get)('courses/:courseId/results')];
        _createResult_decorators = [(0, common_1.Post)('courses/:courseId/results'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _correctResult_decorators = [(0, common_1.Patch)('results/:resultId'), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        _progress_decorators = [(0, common_1.Get)('students/:studentId/progress-report')];
        __esDecorate(_classThis, null, _studentAttendance_decorators, { kind: "method", name: "studentAttendance", static: false, private: false, access: { has: function (obj) { return "studentAttendance" in obj; }, get: function (obj) { return obj.studentAttendance; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _studentResults_decorators, { kind: "method", name: "studentResults", static: false, private: false, access: { has: function (obj) { return "studentResults" in obj; }, get: function (obj) { return obj.studentResults; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _attendanceReports_decorators, { kind: "method", name: "attendanceReports", static: false, private: false, access: { has: function (obj) { return "attendanceReports" in obj; }, get: function (obj) { return obj.attendanceReports; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _resultsReports_decorators, { kind: "method", name: "resultsReports", static: false, private: false, access: { has: function (obj) { return "resultsReports" in obj; }, get: function (obj) { return obj.resultsReports; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _sessions_decorators, { kind: "method", name: "sessions", static: false, private: false, access: { has: function (obj) { return "sessions" in obj; }, get: function (obj) { return obj.sessions; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createSession_decorators, { kind: "method", name: "createSession", static: false, private: false, access: { has: function (obj) { return "createSession" in obj; }, get: function (obj) { return obj.createSession; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _saveAttendance_decorators, { kind: "method", name: "saveAttendance", static: false, private: false, access: { has: function (obj) { return "saveAttendance" in obj; }, get: function (obj) { return obj.saveAttendance; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _attendance_decorators, { kind: "method", name: "attendance", static: false, private: false, access: { has: function (obj) { return "attendance" in obj; }, get: function (obj) { return obj.attendance; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _results_decorators, { kind: "method", name: "results", static: false, private: false, access: { has: function (obj) { return "results" in obj; }, get: function (obj) { return obj.results; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createResult_decorators, { kind: "method", name: "createResult", static: false, private: false, access: { has: function (obj) { return "createResult" in obj; }, get: function (obj) { return obj.createResult; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _correctResult_decorators, { kind: "method", name: "correctResult", static: false, private: false, access: { has: function (obj) { return "correctResult" in obj; }, get: function (obj) { return obj.correctResult; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _progress_decorators, { kind: "method", name: "progress", static: false, private: false, access: { has: function (obj) { return "progress" in obj; }, get: function (obj) { return obj.progress; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        RecordsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return RecordsController = _classThis;
}();
exports.RecordsController = RecordsController;
