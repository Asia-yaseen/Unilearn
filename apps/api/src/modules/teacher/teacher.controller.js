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
exports.TeacherController = void 0;
var common_1 = require("@nestjs/common");
var common_2 = require("@nestjs/common");
var platform_express_1 = require("@nestjs/platform-express");
var multer_1 = require("multer");
var fs_1 = require("fs");
var path_1 = require("path");
var auth_decorators_1 = require("../../auth/auth.decorators");
var TeacherController = function () {
    var _classDecorators = [(0, common_1.Controller)('teacher'), (0, auth_decorators_1.Roles)('Teacher')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _departments_decorators;
    var _departmentRequest_decorators;
    var _requestDepartment_decorators;
    var _profile_decorators;
    var _updateProfile_decorators;
    var _courses_decorators;
    var _students_decorators;
    var _resources_decorators;
    var _createResource_decorators;
    var _createResources_decorators;
    var _uploadResources_decorators;
    var _updateResource_decorators;
    var _deleteResource_decorators;
    var _createAssignment_decorators;
    var _assignments_decorators;
    var _updateAssignment_decorators;
    var _deleteAssignment_decorators;
    var _submissions_decorators;
    var _grade_decorators;
    var _quizzes_decorators;
    var _createQuiz_decorators;
    var _updateQuiz_decorators;
    var _deleteQuiz_decorators;
    var _quizAttempts_decorators;
    var _attendance_decorators;
    var _recordAttendance_decorators;
    var _results_decorators;
    var _publishResult_decorators;
    var _correctResult_decorators;
    var _resultCorrections_decorators;
    var _report_decorators;
    var _conversations_decorators;
    var _announcements_decorators;
    var _publishAnnouncement_decorators;
    var _privateChat_decorators;
    var TeacherController = _classThis = /** @class */ (function () {
        function TeacherController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        TeacherController_1.prototype.teacher = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var role;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!userId)
                                throw new common_1.ForbiddenException('Teacher access is required.');
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id\n      WHERE ur.user_id=$1 AND r.name IN ('Teacher') AND EXISTS (SELECT 1 FROM users u WHERE u.id=$1 AND u.status='ACTIVE')", [userId])];
                        case 1:
                            role = _a.sent();
                            if (!role.rows.length)
                                throw new common_1.ForbiddenException('Teacher access is required.');
                            return [2 /*return*/, userId];
                    }
                });
            });
        };
        TeacherController_1.prototype.assignedCourse = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query('SELECT 1 FROM course_teachers WHERE user_id=$1 AND course_id=$2', [userId, courseId])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows.length)
                                throw new common_1.ForbiddenException('You are not assigned to this course.');
                            return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.ownedAssignment = function (userId, assignmentId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("SELECT a.id FROM assignments a JOIN course_teachers ct ON ct.course_id=a.course_id\n      WHERE a.id=$1 AND ct.user_id=$2", [assignmentId, userId])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows.length)
                                throw new common_1.ForbiddenException('You cannot modify this assignment.');
                            return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.departments = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [2 /*return*/, this.db.query("SELECT id,name,code FROM departments WHERE status='ACTIVE' ORDER BY name").then(function (r) { return r.rows; })];
                    }
                });
            });
        };
        TeacherController_1.prototype.departmentRequest = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("\n      SELECT tdr.*, d.name AS department_name FROM teacher_department_requests tdr\n      JOIN departments d ON d.id=tdr.department_id\n      WHERE tdr.teacher_id=$1 ORDER BY tdr.updated_at DESC LIMIT 1", [userId])];
                        case 2:
                            result = _a.sent();
                            return [2 /*return*/, result.rows[0] || null];
                    }
                });
            });
        };
        TeacherController_1.prototype.requestDepartment = function (userId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var department, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            if (!body.departmentId)
                                throw new common_1.BadRequestException('Select a department.');
                            return [4 /*yield*/, this.db.query("SELECT id FROM departments WHERE id=$1 AND status='ACTIVE'", [body.departmentId])];
                        case 2:
                            department = _a.sent();
                            if (!department.rows.length)
                                throw new common_1.BadRequestException('Department not found.');
                            return [4 /*yield*/, this.db.query("\n      INSERT INTO teacher_department_requests (teacher_id, department_id, status)\n      VALUES ($1,$2,'PENDING')\n      ON CONFLICT (teacher_id, department_id) DO UPDATE SET status='PENDING', reviewed_by=NULL, reviewed_at=NULL, updated_at=CURRENT_TIMESTAMP\n      RETURNING *", [userId, body.departmentId])];
                        case 3:
                            result = _a.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.profile = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT id,email,display_name,created_at,updated_at,status\n      FROM users WHERE id=$1", [userId])];
                        case 2:
                            result = _a.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.updateProfile = function (userId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                var _a, _b, _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _e.sent();
                            if (!((_a = body === null || body === void 0 ? void 0 : body.displayName) === null || _a === void 0 ? void 0 : _a.trim()) && !((_b = body === null || body === void 0 ? void 0 : body.email) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Provide a profile field to update.');
                            return [4 /*yield*/, this.db.query("UPDATE users SET display_name=COALESCE($1,display_name),email=COALESCE($2,email),\n      updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING id,email,display_name,created_at,updated_at,status", [((_c = body.displayName) === null || _c === void 0 ? void 0 : _c.trim()) || null, ((_d = body.email) === null || _d === void 0 ? void 0 : _d.trim().toLowerCase()) || null, userId])];
                        case 2:
                            result = _e.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.courses = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT c.*,d.name department_name,s.name semester_name,\n      (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') student_count\n      FROM course_teachers ct JOIN courses c ON c.id=ct.course_id\n      LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id\n      WHERE ct.user_id=$1 ORDER BY COALESCE(d.name, ''), c.title", [userId])];
                        case 2:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.students = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT u.id,u.email,u.display_name,u.status FROM enrollments e\n      JOIN users u ON u.id=e.student_id WHERE e.course_id=$1 AND e.status='ACTIVE' ORDER BY u.display_name", [courseId])];
                        case 3:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.resources = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query('SELECT * FROM resources WHERE course_id=$1 ORDER BY created_at DESC', [courseId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.createResource = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var course, result;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _c.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _c.sent();
                            return [4 /*yield*/, this.db.query('SELECT department_id FROM courses WHERE id=$1', [courseId])];
                        case 3:
                            course = _c.sent();
                            if (!course.rows[0] || !((_a = body.title) === null || _a === void 0 ? void 0 : _a.trim()) || !((_b = body.storageKey) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Resource details are required.');
                            return [4 /*yield*/, this.db.query("INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification,published_at)\n      VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *", [userId, course.rows[0].department_id, courseId, body.title.trim(), body.resourceType || 'NOTES', body.storageKey.trim(), body.classification || 'NOTES'])];
                        case 4:
                            result = _c.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.createResources = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var course, client, created, _i, _a, file, result, error_1;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _d.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _d.sent();
                            if (!Array.isArray(body.files) || !body.files.length || body.files.length > 20)
                                throw new common_1.BadRequestException('Upload between 1 and 20 resources.');
                            return [4 /*yield*/, this.db.query('SELECT department_id FROM courses WHERE id=$1', [courseId])];
                        case 3:
                            course = _d.sent();
                            if (!course.rows[0])
                                throw new common_1.BadRequestException('Course not found.');
                            return [4 /*yield*/, this.db.connect()];
                        case 4:
                            client = _d.sent();
                            _d.label = 5;
                        case 5:
                            _d.trys.push([5, 12, 14, 15]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 6:
                            _d.sent();
                            created = [];
                            _i = 0, _a = body.files;
                            _d.label = 7;
                        case 7:
                            if (!(_i < _a.length)) return [3 /*break*/, 10];
                            file = _a[_i];
                            if (!((_b = file.title) === null || _b === void 0 ? void 0 : _b.trim()) || !((_c = file.storageKey) === null || _c === void 0 ? void 0 : _c.trim()))
                                throw new common_1.BadRequestException('Every resource requires a name and file key.');
                            return [4 /*yield*/, client.query("INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification,published_at)\n          VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *", [userId, course.rows[0].department_id, courseId, file.title.trim(), file.resourceType || 'DOCUMENT', file.storageKey.trim(), file.classification || 'NOTES'])];
                        case 8:
                            result = _d.sent();
                            created.push(result.rows[0]);
                            _d.label = 9;
                        case 9:
                            _i++;
                            return [3 /*break*/, 7];
                        case 10: return [4 /*yield*/, client.query('COMMIT')];
                        case 11:
                            _d.sent();
                            return [2 /*return*/, { uploaded: created.length, resources: created }];
                        case 12:
                            error_1 = _d.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 13:
                            _d.sent();
                            throw error_1;
                        case 14:
                            client.release();
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.uploadResources = function (userId, courseId, files) {
            return __awaiter(this, void 0, void 0, function () {
                var course, client, created, _i, files_1, file, relativePath, result, error_2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            if (!(files === null || files === void 0 ? void 0 : files.length))
                                throw new common_1.BadRequestException('Select at least one file.');
                            return [4 /*yield*/, this.db.query('SELECT department_id FROM courses WHERE id=$1', [courseId])];
                        case 3:
                            course = _a.sent();
                            if (!course.rows[0])
                                throw new common_1.BadRequestException('Course not found.');
                            return [4 /*yield*/, this.db.connect()];
                        case 4:
                            client = _a.sent();
                            _a.label = 5;
                        case 5:
                            _a.trys.push([5, 12, 14, 15]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 6:
                            _a.sent();
                            created = [];
                            _i = 0, files_1 = files;
                            _a.label = 7;
                        case 7:
                            if (!(_i < files_1.length)) return [3 /*break*/, 10];
                            file = files_1[_i];
                            relativePath = "uploads/resources/".concat(file.filename);
                            return [4 /*yield*/, client.query("\n          INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification,\n            original_name,mime_type,file_size,published_at)\n          VALUES ($1,$2,$3,$4,$5,$6,'NOTES',$7,$8,$9,CURRENT_TIMESTAMP) RETURNING *", [userId, course.rows[0].department_id, courseId, file.originalname, ((0, path_1.extname)(file.originalname).replace('.', '') || 'FILE').toUpperCase(),
                                    relativePath, file.originalname, file.mimetype, file.size])];
                        case 8:
                            result = _a.sent();
                            created.push(result.rows[0]);
                            _a.label = 9;
                        case 9:
                            _i++;
                            return [3 /*break*/, 7];
                        case 10: return [4 /*yield*/, client.query('COMMIT')];
                        case 11:
                            _a.sent();
                            return [2 /*return*/, { uploaded: created.length, resources: created }];
                        case 12:
                            error_2 = _a.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 13:
                            _a.sent();
                            throw error_2;
                        case 14:
                            client.release();
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.updateResource = function (userId, resourceId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var owned, result;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _c.sent();
                            return [4 /*yield*/, this.db.query('SELECT id FROM resources WHERE id=$1 AND owner_id=$2', [resourceId, userId])];
                        case 2:
                            owned = _c.sent();
                            if (!owned.rows.length)
                                throw new common_1.ForbiddenException('You cannot modify this resource.');
                            return [4 /*yield*/, this.db.query("UPDATE resources SET title=COALESCE($1,title), published_at=CASE WHEN $2 THEN CURRENT_TIMESTAMP ELSE NULL END,\n      updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *", [((_a = body.title) === null || _a === void 0 ? void 0 : _a.trim()) || null, (_b = body.published) !== null && _b !== void 0 ? _b : null, resourceId])];
                        case 3:
                            result = _c.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.deleteResource = function (userId, resourceId) {
            return __awaiter(this, void 0, void 0, function () {
                var owned, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query('SELECT id FROM resources WHERE id=$1 AND owner_id=$2', [resourceId, userId])];
                        case 2:
                            owned = _a.sent();
                            if (!owned.rows.length)
                                throw new common_1.ForbiddenException('You cannot delete this resource.');
                            return [4 /*yield*/, this.db.query('DELETE FROM resources WHERE id=$1 RETURNING id', [resourceId])];
                        case 3:
                            result = _a.sent();
                            return [2 /*return*/, { deleted: true, id: result.rows[0].id }];
                    }
                });
            });
        };
        TeacherController_1.prototype.createAssignment = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _b.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _b.sent();
                            if (!((_a = body.title) === null || _a === void 0 ? void 0 : _a.trim()) || !body.deadlineAt || Number(body.maximumScore) <= 0)
                                throw new common_1.BadRequestException('Assignment details are required.');
                            return [4 /*yield*/, this.db.query("INSERT INTO assignments(course_id,creator_id,title,instructions,deadline_at,maximum_score,submission_policy,published_at)\n      VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *", [courseId, userId, body.title.trim(), body.instructions || '', body.deadlineAt, body.maximumScore, body.submissionPolicy || 'ON_TIME_ONLY'])];
                        case 3:
                            result = _b.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.assignments = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query('SELECT * FROM assignments WHERE course_id=$1 ORDER BY deadline_at DESC', [courseId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.updateAssignment = function (userId, assignmentId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                var _a, _b, _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _e.sent();
                            return [4 /*yield*/, this.ownedAssignment(userId, assignmentId)];
                        case 2:
                            _e.sent();
                            if (body.maximumScore !== undefined && Number(body.maximumScore) <= 0)
                                throw new common_1.BadRequestException('Maximum score must be positive.');
                            return [4 /*yield*/, this.db.query("\n      UPDATE assignments SET title=COALESCE($1,title),instructions=COALESCE($2,instructions),\n        deadline_at=COALESCE($3,deadline_at),maximum_score=COALESCE($4,maximum_score),\n        submission_policy=COALESCE($5,submission_policy),\n        published_at=CASE WHEN $6 THEN COALESCE(published_at,CURRENT_TIMESTAMP) ELSE NULL END,\n        updated_at=CURRENT_TIMESTAMP WHERE id=$7 RETURNING *", [((_a = body.title) === null || _a === void 0 ? void 0 : _a.trim()) || null, (_b = body.instructions) !== null && _b !== void 0 ? _b : null, body.deadlineAt || null, (_c = body.maximumScore) !== null && _c !== void 0 ? _c : null, body.submissionPolicy || null, (_d = body.published) !== null && _d !== void 0 ? _d : null, assignmentId])];
                        case 3:
                            result = _e.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.deleteAssignment = function (userId, assignmentId) {
            return __awaiter(this, void 0, void 0, function () {
                var submissions, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.ownedAssignment(userId, assignmentId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query('SELECT 1 FROM submissions WHERE assignment_id=$1 LIMIT 1', [assignmentId])];
                        case 3:
                            submissions = _a.sent();
                            if (submissions.rows.length)
                                throw new common_1.BadRequestException('Assignment cannot be deleted after submissions are recorded.');
                            return [4 /*yield*/, this.db.query('DELETE FROM assignments WHERE id=$1 RETURNING id', [assignmentId])];
                        case 4:
                            result = _a.sent();
                            return [2 /*return*/, { deleted: true, id: result.rows[0].id }];
                    }
                });
            });
        };
        TeacherController_1.prototype.submissions = function (userId, assignmentId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.ownedAssignment(userId, assignmentId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT s.*,u.display_name,u.email FROM submissions s JOIN users u ON u.id=s.student_id\n      WHERE s.assignment_id=$1 ORDER BY s.submitted_at DESC", [assignmentId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.grade = function (userId, submissionId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var owned, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT s.id,a.maximum_score FROM submissions s JOIN assignments a ON a.id=s.assignment_id\n      JOIN course_teachers ct ON ct.course_id=a.course_id WHERE s.id=$1 AND ct.user_id=$2", [submissionId, userId])];
                        case 2:
                            owned = _a.sent();
                            if (!owned.rows[0])
                                throw new common_1.ForbiddenException('You cannot grade this submission.');
                            if (Number(body.score) < 0 || Number(body.score) > Number(owned.rows[0].maximum_score))
                                throw new common_1.BadRequestException('Score exceeds assignment marks.');
                            return [4 /*yield*/, this.db.query("UPDATE submissions SET score=$1,feedback=$2,status='GRADED',updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *", [body.score, body.feedback || '', submissionId])];
                        case 3:
                            result = _a.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.quizzes = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query('SELECT * FROM quizzes WHERE course_id=$1 ORDER BY starts_at DESC', [courseId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.createQuiz = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var client, quiz, _i, _a, _b, index, question, error_3;
                var _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _d.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _d.sent();
                            if (!((_c = body.title) === null || _c === void 0 ? void 0 : _c.trim()) || !body.startsAt || !body.endsAt || Number(body.maximumScore) <= 0)
                                throw new common_1.BadRequestException('Quiz details are required.');
                            return [4 /*yield*/, this.db.connect()];
                        case 3:
                            client = _d.sent();
                            _d.label = 4;
                        case 4:
                            _d.trys.push([4, 12, 14, 15]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 5:
                            _d.sent();
                            return [4 /*yield*/, client.query("INSERT INTO quizzes(course_id,creator_id,title,settings,starts_at,ends_at,maximum_score,published_at)\n        VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP) RETURNING *", [courseId, userId, body.title.trim(), JSON.stringify({ timeLimitMinutes: Number(body.timeLimitMinutes || 30) }), body.startsAt, body.endsAt, body.maximumScore])];
                        case 6:
                            quiz = _d.sent();
                            _i = 0, _a = (body.questions || []).entries();
                            _d.label = 7;
                        case 7:
                            if (!(_i < _a.length)) return [3 /*break*/, 10];
                            _b = _a[_i], index = _b[0], question = _b[1];
                            return [4 /*yield*/, client.query("INSERT INTO quiz_questions(quiz_id,prompt,options,correct_answer,marks,sort_order,question_type) VALUES ($1,$2,$3,$4,$5,$6,$7)", [quiz.rows[0].id, question.prompt, JSON.stringify(question.options || []), question.correctAnswer || '', question.marks || 1, index, (question.questionType || 'MCQ').toUpperCase()])];
                        case 8:
                            _d.sent();
                            _d.label = 9;
                        case 9:
                            _i++;
                            return [3 /*break*/, 7];
                        case 10: return [4 /*yield*/, client.query('COMMIT')];
                        case 11:
                            _d.sent();
                            return [2 /*return*/, quiz.rows[0]];
                        case 12:
                            error_3 = _d.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 13:
                            _d.sent();
                            throw error_3;
                        case 14:
                            client.release();
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.updateQuiz = function (userId, quizId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var owned, result;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _d.sent();
                            return [4 /*yield*/, this.db.query("SELECT q.id FROM quizzes q JOIN course_teachers ct ON ct.course_id=q.course_id\n      WHERE q.id=$1 AND ct.user_id=$2", [quizId, userId])];
                        case 2:
                            owned = _d.sent();
                            if (!owned.rows.length)
                                throw new common_1.ForbiddenException('You cannot modify this quiz.');
                            if (body.maximumScore !== undefined && Number(body.maximumScore) <= 0)
                                throw new common_1.BadRequestException('Maximum score must be positive.');
                            if (body.startsAt && body.endsAt && new Date(body.endsAt) <= new Date(body.startsAt))
                                throw new common_1.BadRequestException('Quiz end time must be after start time.');
                            return [4 /*yield*/, this.db.query("\n      UPDATE quizzes SET title=COALESCE($1,title),starts_at=COALESCE($2,starts_at),ends_at=COALESCE($3,ends_at),\n        maximum_score=COALESCE($4,maximum_score),\n        settings=CASE WHEN $5 IS NULL THEN settings ELSE jsonb_set(settings,'{timeLimitMinutes}',$5::jsonb) END,\n        published_at=CASE WHEN $6 THEN COALESCE(published_at,CURRENT_TIMESTAMP) ELSE NULL END,\n        updated_at=CURRENT_TIMESTAMP WHERE id=$7 RETURNING *", [((_a = body.title) === null || _a === void 0 ? void 0 : _a.trim()) || null, body.startsAt || null, body.endsAt || null, (_b = body.maximumScore) !== null && _b !== void 0 ? _b : null, body.timeLimitMinutes === undefined ? null : JSON.stringify(Number(body.timeLimitMinutes)), (_c = body.published) !== null && _c !== void 0 ? _c : null, quizId])];
                        case 3:
                            result = _d.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.deleteQuiz = function (userId, quizId) {
            return __awaiter(this, void 0, void 0, function () {
                var owned, attempts, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT q.id FROM quizzes q JOIN course_teachers ct ON ct.course_id=q.course_id\n      WHERE q.id=$1 AND ct.user_id=$2", [quizId, userId])];
                        case 2:
                            owned = _a.sent();
                            if (!owned.rows.length)
                                throw new common_1.ForbiddenException('You cannot delete this quiz.');
                            return [4 /*yield*/, this.db.query('SELECT 1 FROM quiz_attempts WHERE quiz_id=$1 LIMIT 1', [quizId])];
                        case 3:
                            attempts = _a.sent();
                            if (attempts.rows.length)
                                throw new common_1.BadRequestException('Quiz cannot be deleted after attempts are recorded.');
                            return [4 /*yield*/, this.db.query('DELETE FROM quizzes WHERE id=$1 RETURNING id', [quizId])];
                        case 4:
                            result = _a.sent();
                            return [2 /*return*/, { deleted: true, id: result.rows[0].id }];
                    }
                });
            });
        };
        TeacherController_1.prototype.quizAttempts = function (userId, quizId) {
            return __awaiter(this, void 0, void 0, function () {
                var owned;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT q.id FROM quizzes q JOIN course_teachers ct ON ct.course_id=q.course_id\n      WHERE q.id=$1 AND ct.user_id=$2", [quizId, userId])];
                        case 2:
                            owned = _a.sent();
                            if (!owned.rows.length)
                                throw new common_1.ForbiddenException('You cannot view this quiz.');
                            return [4 /*yield*/, this.db.query("SELECT qa.*,u.display_name,u.email FROM quiz_attempts qa JOIN users u ON u.id=qa.student_id\n      WHERE qa.quiz_id=$1 ORDER BY qa.updated_at DESC", [quizId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.attendance = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT s.*,json_agg(json_build_object('studentId',r.student_id,'status',r.status) ORDER BY r.student_id) FILTER (WHERE r.id IS NOT NULL) records\n      FROM attendance_sessions s LEFT JOIN attendance_records r ON r.session_id=s.id WHERE s.course_id=$1 GROUP BY s.id ORDER BY s.session_at DESC", [courseId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.recordAttendance = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var validStatuses, sessionAt, opensAt, closesAt, now, client, session, _i, _a, record, error_4;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _b.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _b.sent();
                            validStatuses = new Set(['PRESENT', 'ABSENT', 'EXCUSED', 'LATE']);
                            if (!body.sessionAt || !Array.isArray(body.records) || body.records.some(function (record) { return !record.studentId || !validStatuses.has(record.status); }))
                                throw new common_1.BadRequestException('Attendance details are invalid.');
                            sessionAt = new Date(body.sessionAt);
                            opensAt = new Date(body.attendanceOpensAt || sessionAt.getTime() - 15 * 60000);
                            closesAt = new Date(body.attendanceClosesAt || sessionAt.getTime() + 30 * 60000);
                            if (![sessionAt, opensAt, closesAt].every(function (date) { return !Number.isNaN(date.getTime()); }) || closesAt <= opensAt)
                                throw new common_1.BadRequestException('Attendance timeframe is invalid.');
                            now = new Date();
                            if (now < opensAt || now > closesAt)
                                throw new common_1.BadRequestException('Attendance can only be recorded during the configured class timeframe.');
                            return [4 /*yield*/, this.db.connect()];
                        case 3:
                            client = _b.sent();
                            _b.label = 4;
                        case 4:
                            _b.trys.push([4, 12, 14, 15]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 5:
                            _b.sent();
                            return [4 /*yield*/, client.query("INSERT INTO attendance_sessions(course_id,teacher_id,session_at,topic,attendance_opens_at,attendance_closes_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *", [courseId, userId, sessionAt.toISOString(), body.topic || 'Class session', opensAt.toISOString(), closesAt.toISOString()])];
                        case 6:
                            session = _b.sent();
                            _i = 0, _a = body.records || [];
                            _b.label = 7;
                        case 7:
                            if (!(_i < _a.length)) return [3 /*break*/, 10];
                            record = _a[_i];
                            return [4 /*yield*/, client.query("INSERT INTO attendance_records(session_id,student_id,status,recorded_by)\n          VALUES ($1,$2,$3,$4) ON CONFLICT (session_id,student_id) DO UPDATE SET status=EXCLUDED.status,recorded_by=EXCLUDED.recorded_by,updated_at=CURRENT_TIMESTAMP", [session.rows[0].id, record.studentId, record.status, userId])];
                        case 8:
                            _b.sent();
                            _b.label = 9;
                        case 9:
                            _i++;
                            return [3 /*break*/, 7];
                        case 10: return [4 /*yield*/, client.query('COMMIT')];
                        case 11:
                            _b.sent();
                            return [2 /*return*/, session.rows[0]];
                        case 12:
                            error_4 = _b.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 13:
                            _b.sent();
                            throw error_4;
                        case 14:
                            client.release();
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.results = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT r.*,u.display_name,u.email FROM results r JOIN users u ON u.id=r.student_id\n      WHERE r.course_id=$1 ORDER BY r.created_at DESC", [courseId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.publishResult = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var enrolled, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            if (!body.studentId || !body.activityType || !body.activityId || Number(body.maximumScore) <= 0 || Number(body.score) < 0)
                                throw new common_1.BadRequestException('Result details are required.');
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [courseId, body.studentId])];
                        case 3:
                            enrolled = _a.sent();
                            if (!enrolled.rows.length)
                                throw new common_1.ForbiddenException('Result can only be published for an enrolled student.');
                            return [4 /*yield*/, this.db.query("INSERT INTO results(course_id,student_id,activity_type,activity_id,score,maximum_score,published_at)\n      VALUES ($1,$2,$3,$4,$5,$6,CURRENT_TIMESTAMP) ON CONFLICT (student_id,activity_type,activity_id)\n      DO UPDATE SET score=EXCLUDED.score,maximum_score=EXCLUDED.maximum_score,published_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP RETURNING *", [courseId, body.studentId, body.activityType, body.activityId, body.score, body.maximumScore])];
                        case 4:
                            result = _a.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.correctResult = function (userId, resultId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var owned, maximum, result;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _b.sent();
                            return [4 /*yield*/, this.db.query("SELECT r.* FROM results r JOIN course_teachers ct ON ct.course_id=r.course_id\n      WHERE r.id=$1 AND ct.user_id=$2", [resultId, userId])];
                        case 2:
                            owned = _b.sent();
                            if (!owned.rows[0])
                                throw new common_1.ForbiddenException('You cannot correct this result.');
                            maximum = (_a = body.maximumScore) !== null && _a !== void 0 ? _a : Number(owned.rows[0].maximum_score);
                            if (maximum <= 0 || Number(body.score) < 0 || Number(body.score) > maximum)
                                throw new common_1.BadRequestException('Score must be within maximum marks.');
                            return [4 /*yield*/, this.db.query("INSERT INTO result_corrections(result_id,corrected_by,previous_score,previous_maximum_score,new_score,new_maximum_score,feedback)\n      VALUES ($1,$2,$3,$4,$5,$6,$7)", [resultId, userId, owned.rows[0].score, owned.rows[0].maximum_score, body.score, maximum, body.feedback || ''])];
                        case 3:
                            _b.sent();
                            return [4 /*yield*/, this.db.query("UPDATE results SET score=$1,maximum_score=$2,updated_at=CURRENT_TIMESTAMP\n      WHERE id=$3 RETURNING *", [body.score, maximum, resultId])];
                        case 4:
                            result = _b.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'RESULT_CORRECTED','result',$2,$3)", [userId, resultId, { score: body.score, maximumScore: maximum, feedback: body.feedback || '' }])];
                        case 5:
                            _b.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        TeacherController_1.prototype.resultCorrections = function (userId, resultId) {
            return __awaiter(this, void 0, void 0, function () {
                var owned;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT r.id FROM results r JOIN course_teachers ct ON ct.course_id=r.course_id\n      WHERE r.id=$1 AND ct.user_id=$2", [resultId, userId])];
                        case 2:
                            owned = _a.sent();
                            if (!owned.rows.length)
                                throw new common_1.ForbiddenException('You cannot view this result history.');
                            return [4 /*yield*/, this.db.query("SELECT rc.*,u.display_name AS corrected_by_name\n      FROM result_corrections rc LEFT JOIN users u ON u.id=rc.corrected_by\n      WHERE rc.result_id=$1 ORDER BY rc.created_at DESC", [resultId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.report = function (userId, courseId, studentId) {
            return __awaiter(this, void 0, void 0, function () {
                var enrolled, _a, student, attendance, assignments, quizzes, results;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _b.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _b.sent();
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [courseId, studentId])];
                        case 3:
                            enrolled = _b.sent();
                            if (!enrolled.rows.length)
                                throw new common_1.ForbiddenException('Student is not enrolled in this course.');
                            return [4 /*yield*/, Promise.all([
                                    this.db.query('SELECT id,email,display_name,status FROM users WHERE id=$1', [studentId]),
                                    this.db.query("SELECT count(*)::int sessions,count(*) FILTER (WHERE r.status IN ('PRESENT','LATE'))::int present\n        FROM attendance_sessions s JOIN attendance_records r ON r.session_id=s.id WHERE s.course_id=$1 AND r.student_id=$2", [courseId, studentId]),
                                    this.db.query("SELECT round(avg(s.score/a.maximum_score*100),2) average FROM submissions s JOIN assignments a ON a.id=s.assignment_id\n        WHERE a.course_id=$1 AND s.student_id=$2 AND s.score IS NOT NULL", [courseId, studentId]),
                                    this.db.query("SELECT round(avg(score),2) average FROM quiz_attempts WHERE student_id=$1 AND quiz_id IN (SELECT id FROM quizzes WHERE course_id=$2)", [studentId, courseId]),
                                    this.db.query("SELECT round(avg(score/maximum_score*100),2) average FROM results WHERE course_id=$1 AND student_id=$2 AND published_at IS NOT NULL", [courseId, studentId]),
                                ])];
                        case 4:
                            _a = _b.sent(), student = _a[0], attendance = _a[1], assignments = _a[2], quizzes = _a[3], results = _a[4];
                            return [2 /*return*/, { student: student.rows[0], attendance: attendance.rows[0], assignmentAverage: assignments.rows[0].average, quizAverage: quizzes.rows[0].average, resultAverage: results.rows[0].average }];
                    }
                });
            });
        };
        TeacherController_1.prototype.conversations = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("SELECT c.* FROM conversations c\n      WHERE c.course_id=$1 AND EXISTS (\n        SELECT 1 FROM conversation_participants teacher_participant\n        WHERE teacher_participant.conversation_id=c.id AND teacher_participant.user_id=$2\n      ) ORDER BY c.updated_at DESC", [courseId, userId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.announcements = function (userId, courseId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, this.db.query("\n      SELECT c.*,m.body AS latest_message,m.sent_at AS latest_sent_at\n      FROM conversations c\n      LEFT JOIN LATERAL (SELECT body,sent_at FROM messages WHERE conversation_id=c.id ORDER BY sent_at DESC LIMIT 1) m ON true\n      WHERE c.course_id=$1 AND c.kind='ANNOUNCEMENT'\n      ORDER BY c.updated_at DESC", [courseId])];
                        case 3: return [2 /*return*/, (_a.sent()).rows];
                    }
                });
            });
        };
        TeacherController_1.prototype.publishAnnouncement = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var client, conversation, text, students, _i, _a, student, error_5;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _d.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _d.sent();
                            if (!((_b = body.content) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Announcement content is required.');
                            return [4 /*yield*/, this.db.connect()];
                        case 3:
                            client = _d.sent();
                            _d.label = 4;
                        case 4:
                            _d.trys.push([4, 16, 18, 19]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 5:
                            _d.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversations(course_id,kind) VALUES ($1,'ANNOUNCEMENT') RETURNING *", [courseId])];
                        case 6:
                            conversation = _d.sent();
                            text = ((_c = body.title) === null || _c === void 0 ? void 0 : _c.trim()) ? "".concat(body.title.trim(), "\n\n").concat(body.content.trim()) : body.content.trim();
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [conversation.rows[0].id, userId])];
                        case 7:
                            _d.sent();
                            return [4 /*yield*/, client.query("SELECT student_id FROM enrollments WHERE course_id=$1 AND status='ACTIVE'", [courseId])];
                        case 8:
                            students = _d.sent();
                            _i = 0, _a = students.rows;
                            _d.label = 9;
                        case 9:
                            if (!(_i < _a.length)) return [3 /*break*/, 12];
                            student = _a[_i];
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [conversation.rows[0].id, student.student_id])];
                        case 10:
                            _d.sent();
                            _d.label = 11;
                        case 11:
                            _i++;
                            return [3 /*break*/, 9];
                        case 12: return [4 /*yield*/, client.query("INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3)", [conversation.rows[0].id, userId, text])];
                        case 13:
                            _d.sent();
                            return [4 /*yield*/, client.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n        VALUES ($1,'COURSE_ANNOUNCEMENT_PUBLISHED','conversation',$2,$3)", [userId, conversation.rows[0].id, { courseId: courseId, title: body.title || '' }])];
                        case 14:
                            _d.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 15:
                            _d.sent();
                            return [2 /*return*/, conversation.rows[0]];
                        case 16:
                            error_5 = _d.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 17:
                            _d.sent();
                            throw error_5;
                        case 18:
                            client.release();
                            return [7 /*endfinally*/];
                        case 19: return [2 /*return*/];
                    }
                });
            });
        };
        TeacherController_1.prototype.privateChat = function (userId, courseId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var enrolled, existing, client, conversation, error_6;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.teacher(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.assignedCourse(userId, courseId)];
                        case 2:
                            _a.sent();
                            if (!body.studentId)
                                throw new common_1.BadRequestException('Select a student.');
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [courseId, body.studentId])];
                        case 3:
                            enrolled = _a.sent();
                            if (!enrolled.rows.length)
                                throw new common_1.ForbiddenException('Student is not enrolled in this course.');
                            return [4 /*yield*/, this.db.query("\n      SELECT c.id FROM conversations c\n      JOIN conversation_participants p1 ON p1.conversation_id=c.id AND p1.user_id=$2 AND p1.left_at IS NULL\n      JOIN conversation_participants p2 ON p2.conversation_id=c.id AND p2.user_id=$3 AND p2.left_at IS NULL\n      WHERE c.course_id=$1 AND c.kind='DIRECT' LIMIT 1", [courseId, userId, body.studentId])];
                        case 4:
                            existing = _a.sent();
                            if (existing.rows[0])
                                return [2 /*return*/, existing.rows[0]];
                            return [4 /*yield*/, this.db.connect()];
                        case 5:
                            client = _a.sent();
                            _a.label = 6;
                        case 6:
                            _a.trys.push([6, 11, 13, 14]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 7:
                            _a.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversations(course_id,kind) VALUES ($1,'DIRECT') RETURNING *", [courseId])];
                        case 8:
                            conversation = _a.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2),($1,$3) ON CONFLICT DO NOTHING", [conversation.rows[0].id, userId, body.studentId])];
                        case 9:
                            _a.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 10:
                            _a.sent();
                            return [2 /*return*/, conversation.rows[0]];
                        case 11:
                            error_6 = _a.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 12:
                            _a.sent();
                            throw error_6;
                        case 13:
                            client.release();
                            return [7 /*endfinally*/];
                        case 14: return [2 /*return*/];
                    }
                });
            });
        };
        return TeacherController_1;
    }());
    __setFunctionName(_classThis, "TeacherController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _departments_decorators = [(0, common_1.Get)('departments')];
        _departmentRequest_decorators = [(0, common_1.Get)('department-request')];
        _requestDepartment_decorators = [(0, common_1.Post)('department-request')];
        _profile_decorators = [(0, common_1.Get)('profile')];
        _updateProfile_decorators = [(0, common_1.Patch)('profile')];
        _courses_decorators = [(0, common_1.Get)('courses')];
        _students_decorators = [(0, common_1.Get)('courses/:courseId/students')];
        _resources_decorators = [(0, common_1.Get)('courses/:courseId/resources')];
        _createResource_decorators = [(0, common_1.Post)('courses/:courseId/resources')];
        _createResources_decorators = [(0, common_1.Post)('courses/:courseId/resources/batch')];
        _uploadResources_decorators = [(0, common_1.Post)('courses/:courseId/resources/upload'), (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 20, {
                storage: (0, multer_1.diskStorage)({
                    destination: function (_req, _file, callback) {
                        var destination = (0, path_1.join)(process.cwd(), 'uploads', 'resources');
                        if (!(0, fs_1.existsSync)(destination))
                            (0, fs_1.mkdirSync)(destination, { recursive: true });
                        callback(null, destination);
                    },
                    filename: function (_req, file, callback) {
                        var safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
                        callback(null, "".concat(Date.now(), "-").concat(safeName));
                    },
                }),
                limits: { fileSize: 25 * 1024 * 1024 },
            }))];
        _updateResource_decorators = [(0, common_1.Patch)('resources/:resourceId')];
        _deleteResource_decorators = [(0, common_2.Delete)('resources/:resourceId')];
        _createAssignment_decorators = [(0, common_1.Post)('courses/:courseId/assignments')];
        _assignments_decorators = [(0, common_1.Get)('courses/:courseId/assignments')];
        _updateAssignment_decorators = [(0, common_1.Patch)('assignments/:assignmentId')];
        _deleteAssignment_decorators = [(0, common_2.Delete)('assignments/:assignmentId')];
        _submissions_decorators = [(0, common_1.Get)('assignments/:assignmentId/submissions')];
        _grade_decorators = [(0, common_1.Patch)('submissions/:submissionId/grade')];
        _quizzes_decorators = [(0, common_1.Get)('courses/:courseId/quizzes')];
        _createQuiz_decorators = [(0, common_1.Post)('courses/:courseId/quizzes')];
        _updateQuiz_decorators = [(0, common_1.Patch)('quizzes/:quizId')];
        _deleteQuiz_decorators = [(0, common_2.Delete)('quizzes/:quizId')];
        _quizAttempts_decorators = [(0, common_1.Get)('quizzes/:quizId/attempts')];
        _attendance_decorators = [(0, common_1.Get)('courses/:courseId/attendance')];
        _recordAttendance_decorators = [(0, common_1.Post)('courses/:courseId/attendance')];
        _results_decorators = [(0, common_1.Get)('courses/:courseId/results')];
        _publishResult_decorators = [(0, common_1.Post)('courses/:courseId/results')];
        _correctResult_decorators = [(0, common_1.Patch)('results/:resultId')];
        _resultCorrections_decorators = [(0, common_1.Get)('results/:resultId/corrections')];
        _report_decorators = [(0, common_1.Get)('courses/:courseId/report/:studentId')];
        _conversations_decorators = [(0, common_1.Get)('courses/:courseId/conversations')];
        _announcements_decorators = [(0, common_1.Get)('courses/:courseId/announcements')];
        _publishAnnouncement_decorators = [(0, common_1.Post)('courses/:courseId/announcements')];
        _privateChat_decorators = [(0, common_1.Post)('courses/:courseId/private-chat')];
        __esDecorate(_classThis, null, _departments_decorators, { kind: "method", name: "departments", static: false, private: false, access: { has: function (obj) { return "departments" in obj; }, get: function (obj) { return obj.departments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _departmentRequest_decorators, { kind: "method", name: "departmentRequest", static: false, private: false, access: { has: function (obj) { return "departmentRequest" in obj; }, get: function (obj) { return obj.departmentRequest; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _requestDepartment_decorators, { kind: "method", name: "requestDepartment", static: false, private: false, access: { has: function (obj) { return "requestDepartment" in obj; }, get: function (obj) { return obj.requestDepartment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _profile_decorators, { kind: "method", name: "profile", static: false, private: false, access: { has: function (obj) { return "profile" in obj; }, get: function (obj) { return obj.profile; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _updateProfile_decorators, { kind: "method", name: "updateProfile", static: false, private: false, access: { has: function (obj) { return "updateProfile" in obj; }, get: function (obj) { return obj.updateProfile; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _courses_decorators, { kind: "method", name: "courses", static: false, private: false, access: { has: function (obj) { return "courses" in obj; }, get: function (obj) { return obj.courses; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _students_decorators, { kind: "method", name: "students", static: false, private: false, access: { has: function (obj) { return "students" in obj; }, get: function (obj) { return obj.students; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _resources_decorators, { kind: "method", name: "resources", static: false, private: false, access: { has: function (obj) { return "resources" in obj; }, get: function (obj) { return obj.resources; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createResource_decorators, { kind: "method", name: "createResource", static: false, private: false, access: { has: function (obj) { return "createResource" in obj; }, get: function (obj) { return obj.createResource; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createResources_decorators, { kind: "method", name: "createResources", static: false, private: false, access: { has: function (obj) { return "createResources" in obj; }, get: function (obj) { return obj.createResources; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _uploadResources_decorators, { kind: "method", name: "uploadResources", static: false, private: false, access: { has: function (obj) { return "uploadResources" in obj; }, get: function (obj) { return obj.uploadResources; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _updateResource_decorators, { kind: "method", name: "updateResource", static: false, private: false, access: { has: function (obj) { return "updateResource" in obj; }, get: function (obj) { return obj.updateResource; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _deleteResource_decorators, { kind: "method", name: "deleteResource", static: false, private: false, access: { has: function (obj) { return "deleteResource" in obj; }, get: function (obj) { return obj.deleteResource; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createAssignment_decorators, { kind: "method", name: "createAssignment", static: false, private: false, access: { has: function (obj) { return "createAssignment" in obj; }, get: function (obj) { return obj.createAssignment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _assignments_decorators, { kind: "method", name: "assignments", static: false, private: false, access: { has: function (obj) { return "assignments" in obj; }, get: function (obj) { return obj.assignments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _updateAssignment_decorators, { kind: "method", name: "updateAssignment", static: false, private: false, access: { has: function (obj) { return "updateAssignment" in obj; }, get: function (obj) { return obj.updateAssignment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _deleteAssignment_decorators, { kind: "method", name: "deleteAssignment", static: false, private: false, access: { has: function (obj) { return "deleteAssignment" in obj; }, get: function (obj) { return obj.deleteAssignment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _submissions_decorators, { kind: "method", name: "submissions", static: false, private: false, access: { has: function (obj) { return "submissions" in obj; }, get: function (obj) { return obj.submissions; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _grade_decorators, { kind: "method", name: "grade", static: false, private: false, access: { has: function (obj) { return "grade" in obj; }, get: function (obj) { return obj.grade; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _quizzes_decorators, { kind: "method", name: "quizzes", static: false, private: false, access: { has: function (obj) { return "quizzes" in obj; }, get: function (obj) { return obj.quizzes; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createQuiz_decorators, { kind: "method", name: "createQuiz", static: false, private: false, access: { has: function (obj) { return "createQuiz" in obj; }, get: function (obj) { return obj.createQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _updateQuiz_decorators, { kind: "method", name: "updateQuiz", static: false, private: false, access: { has: function (obj) { return "updateQuiz" in obj; }, get: function (obj) { return obj.updateQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _deleteQuiz_decorators, { kind: "method", name: "deleteQuiz", static: false, private: false, access: { has: function (obj) { return "deleteQuiz" in obj; }, get: function (obj) { return obj.deleteQuiz; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _quizAttempts_decorators, { kind: "method", name: "quizAttempts", static: false, private: false, access: { has: function (obj) { return "quizAttempts" in obj; }, get: function (obj) { return obj.quizAttempts; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _attendance_decorators, { kind: "method", name: "attendance", static: false, private: false, access: { has: function (obj) { return "attendance" in obj; }, get: function (obj) { return obj.attendance; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _recordAttendance_decorators, { kind: "method", name: "recordAttendance", static: false, private: false, access: { has: function (obj) { return "recordAttendance" in obj; }, get: function (obj) { return obj.recordAttendance; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _results_decorators, { kind: "method", name: "results", static: false, private: false, access: { has: function (obj) { return "results" in obj; }, get: function (obj) { return obj.results; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _publishResult_decorators, { kind: "method", name: "publishResult", static: false, private: false, access: { has: function (obj) { return "publishResult" in obj; }, get: function (obj) { return obj.publishResult; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _correctResult_decorators, { kind: "method", name: "correctResult", static: false, private: false, access: { has: function (obj) { return "correctResult" in obj; }, get: function (obj) { return obj.correctResult; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _resultCorrections_decorators, { kind: "method", name: "resultCorrections", static: false, private: false, access: { has: function (obj) { return "resultCorrections" in obj; }, get: function (obj) { return obj.resultCorrections; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _report_decorators, { kind: "method", name: "report", static: false, private: false, access: { has: function (obj) { return "report" in obj; }, get: function (obj) { return obj.report; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _conversations_decorators, { kind: "method", name: "conversations", static: false, private: false, access: { has: function (obj) { return "conversations" in obj; }, get: function (obj) { return obj.conversations; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _announcements_decorators, { kind: "method", name: "announcements", static: false, private: false, access: { has: function (obj) { return "announcements" in obj; }, get: function (obj) { return obj.announcements; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _publishAnnouncement_decorators, { kind: "method", name: "publishAnnouncement", static: false, private: false, access: { has: function (obj) { return "publishAnnouncement" in obj; }, get: function (obj) { return obj.publishAnnouncement; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _privateChat_decorators, { kind: "method", name: "privateChat", static: false, private: false, access: { has: function (obj) { return "privateChat" in obj; }, get: function (obj) { return obj.privateChat; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        TeacherController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return TeacherController = _classThis;
}();
exports.TeacherController = TeacherController;
