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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
var common_1 = require("@nestjs/common");
var common_2 = require("@nestjs/common");
var bcryptjs_1 = require("bcryptjs");
var auth_decorators_1 = require("../auth/auth.decorators");
var UsersController = function () {
    var _classDecorators = [(0, common_1.Controller)('users')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _myProfile_decorators;
    var _getStudents_decorators;
    var _getStudentProfile_decorators;
    var _getTeacherProfile_decorators;
    var _getEnrollments_decorators;
    var _getTeacherDepartmentRequests_decorators;
    var _reviewTeacherDepartmentRequest_decorators;
    var _createEnrollment_decorators;
    var _updateEnrollment_decorators;
    var _deleteEnrollment_decorators;
    var _getDatabaseModels_decorators;
    var _getUsers_decorators;
    var _createUser_decorators;
    var _updateUser_decorators;
    var UsersController = _classThis = /** @class */ (function () {
        function UsersController_1(pool) {
            this.pool = (__runInitializers(this, _instanceExtraInitializers), pool);
        }
        UsersController_1.prototype.myProfile = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, profile, enrollment;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, Promise.all([
                                this.pool.query("SELECT u.id,u.email,u.display_name,u.status,u.registration_number,u.created_at,u.updated_at,\n        se.student_id,se.first_name,se.last_name,se.department,se.program,se.enrollment_year,se.selected_course\n        FROM users u LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email\n        WHERE u.id=$1 LIMIT 1", [(_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id]),
                                this.pool.query("SELECT c.id,c.code,c.title,c.status,d.name AS department_name,s.name AS semester_name,e.status AS enrollment_status\n        FROM enrollments e JOIN courses c ON c.id=e.course_id\n        LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id\n        WHERE e.student_id=$1 ORDER BY e.created_at DESC", [(_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id]),
                            ])];
                        case 1:
                            _a = _d.sent(), profile = _a[0], enrollment = _a[1];
                            if (!profile.rows[0])
                                throw new common_1.BadRequestException('Student profile not found.');
                            return [2 /*return*/, { profile: profile.rows[0], enrollments: enrollment.rows }];
                    }
                });
            });
        };
        UsersController_1.prototype.requireAdministrator = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!userId)
                                throw new common_1.ForbiddenException('Administrator access is required.');
                            return [4 /*yield*/, this.pool.query("\n      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id\n      WHERE ur.user_id=$1 AND r.name='Admin'", [userId])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows.length)
                                throw new common_1.ForbiddenException('Administrator access is required.');
                            return [2 /*return*/];
                    }
                });
            });
        };
        UsersController_1.prototype.requireStaff = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!userId)
                                throw new common_1.ForbiddenException('Administrator or Teacher access is required.');
                            return [4 /*yield*/, this.pool.query("\n      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id\n      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator', 'Teacher')", [userId])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows.length)
                                throw new common_1.ForbiddenException('Administrator or Teacher access is required.');
                            return [2 /*return*/];
                    }
                });
            });
        };
        UsersController_1.prototype.getStudents = function () {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.pool.query("SELECT u.id, u.email, u.display_name AS \"displayName\", u.status,\n              u.created_at AS \"createdAt\", COALESCE(u.registration_number,se.student_id) AS \"registrationNumber\",\n              se.department, se.program\n       FROM users u\n       JOIN user_roles ur ON ur.user_id = u.id\n       JOIN roles r ON r.id = ur.role_id\n       LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email\n       WHERE r.name = 'Student'\n       ORDER BY u.created_at DESC")];
                        case 1:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        UsersController_1.prototype.getStudentProfile = function (id) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, profile, enrollments, results, attendance;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, Promise.all([
                                this.pool.query("\n        SELECT u.id,u.email,u.display_name,u.status,u.created_at,u.updated_at,\n          se.student_id,se.first_name,se.last_name,se.department,se.program,se.enrollment_year,\n          se.selected_course,se.status AS enrollment_status\n        FROM users u\n        LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email\n        WHERE u.id=$1 LIMIT 1", [id]),
                                this.pool.query("SELECT c.id,c.code,c.title,c.status AS course_status,e.status,e.created_at,e.updated_at\n        FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=$1 ORDER BY e.created_at DESC", [id]),
                                this.pool.query("SELECT r.*,c.code,c.title FROM results r JOIN courses c ON c.id=r.course_id\n        WHERE r.student_id=$1 AND r.published_at IS NOT NULL ORDER BY r.published_at DESC", [id]),
                                this.pool.query("SELECT ar.status,count(*)::int AS count FROM attendance_records ar\n        WHERE ar.student_id=$1 GROUP BY ar.status", [id]),
                            ])];
                        case 1:
                            _a = _b.sent(), profile = _a[0], enrollments = _a[1], results = _a[2], attendance = _a[3];
                            if (!profile.rows[0])
                                throw new common_1.BadRequestException('Student not found.');
                            return [2 /*return*/, { profile: profile.rows[0], enrollments: enrollments.rows, results: results.rows, attendance: attendance.rows }];
                    }
                });
            });
        };
        UsersController_1.prototype.getTeacherProfile = function (id) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, profile, courses;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, Promise.all([
                                this.pool.query("SELECT u.id,u.email,u.display_name,u.status,u.registration_number,u.created_at,u.updated_at\n        FROM users u WHERE u.id=$1 LIMIT 1", [id]),
                                this.pool.query("SELECT c.id,c.code,c.title,d.name AS department_name,s.name AS semester_name\n        FROM course_teachers ct JOIN courses c ON c.id=ct.course_id\n        LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id\n        WHERE ct.user_id=$1 ORDER BY c.title", [id]),
                            ])];
                        case 1:
                            _a = _b.sent(), profile = _a[0], courses = _a[1];
                            if (!profile.rows[0])
                                throw new common_1.BadRequestException('User not found.');
                            return [2 /*return*/, __assign(__assign({}, profile.rows[0]), { courses: courses.rows })];
                    }
                });
            });
        };
        UsersController_1.prototype.getEnrollments = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.requireStaff(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.pool.query("\n      SELECT * FROM student_enrollments ORDER BY created_at DESC")];
                        case 2:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        UsersController_1.prototype.getTeacherDepartmentRequests = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.requireAdministrator(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.pool.query("\n      SELECT tdr.id, tdr.status, tdr.created_at AS \"createdAt\",\n             u.id AS \"teacherId\", u.display_name AS \"teacherName\", u.email AS \"teacherEmail\",\n             d.id AS \"departmentId\", d.name AS \"departmentName\"\n      FROM teacher_department_requests tdr\n      JOIN users u ON u.id=tdr.teacher_id\n      JOIN departments d ON d.id=tdr.department_id\n      ORDER BY tdr.created_at DESC")];
                        case 2:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        UsersController_1.prototype.reviewTeacherDepartmentRequest = function (id, userId, body) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.requireAdministrator(userId)];
                        case 1:
                            _a.sent();
                            if (!['APPROVED', 'REJECTED'].includes(body.status || ''))
                                throw new common_1.BadRequestException('Status must be APPROVED or REJECTED.');
                            return [4 /*yield*/, this.pool.query("\n      UPDATE teacher_department_requests SET status=$1, reviewed_by=$2, reviewed_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP\n      WHERE id=$3 RETURNING *", [body.status, userId, id])];
                        case 2:
                            result = _a.sent();
                            if (!result.rows[0])
                                throw new common_1.BadRequestException('Department request not found.');
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        UsersController_1.prototype.createEnrollment = function (request, body) {
            return __awaiter(this, void 0, void 0, function () {
                var required, missing, roles, isStudent, userId, client, account, registrationNumber, course, _a, deadlineEnd, existing, activeCount, result, error_1;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            required = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender',
                                'nationality', 'address', 'city', 'state', 'postalCode', 'country', 'department', 'program', 'selectedCourse',
                                'enrollmentYear', 'guardianName', 'guardianPhone', 'guardianRelation', 'previousSchool',
                                'previousQualification', 'emergencyContact', 'emergencyPhone'];
                            missing = required.filter(function (field) { return body[field] === undefined || String(body[field]).trim() === ''; });
                            if (missing.length)
                                throw new common_1.BadRequestException("Missing required fields: ".concat(missing.join(', ')));
                            roles = ((_b = request.authUser) === null || _b === void 0 ? void 0 : _b.roles) || [];
                            isStudent = roles.some(function (role) { return /^Student$/i.test(role); });
                            userId = isStudent ? (_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id : body.userId;
                            if (isStudent && !userId)
                                throw new common_1.ForbiddenException('Student account could not be verified.');
                            return [4 /*yield*/, this.pool.connect()];
                        case 1:
                            client = _d.sent();
                            _d.label = 2;
                        case 2:
                            _d.trys.push([2, 16, 18, 19]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _d.sent();
                            return [4 /*yield*/, client.query("\n        SELECT u.id,u.status,u.registration_number FROM users u\n        JOIN user_roles ur ON ur.user_id=u.id\n        JOIN roles r ON r.id=ur.role_id\n        WHERE u.id=$1 AND r.name='Student'", [userId])];
                        case 4:
                            account = _d.sent();
                            if (!account.rows[0])
                                throw new common_1.ForbiddenException('Verified Student account is required.');
                            if (account.rows[0].status !== 'ACTIVE')
                                throw new common_1.ForbiddenException('The Student account is inactive.');
                            registrationNumber = String(body.studentId || '').trim() || account.rows[0].registration_number ||
                                "UL-".concat(new Date().getFullYear(), "-").concat(String(account.rows[0].id).slice(0, 8).toUpperCase());
                            if (!body.courseId) return [3 /*break*/, 6];
                            return [4 /*yield*/, client.query("SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline\n          FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id\n          WHERE c.id=$1 FOR UPDATE OF c", [body.courseId])];
                        case 5:
                            _a = _d.sent();
                            return [3 /*break*/, 8];
                        case 6: return [4 /*yield*/, client.query("SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline\n          FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id\n          WHERE c.title=$1 OR c.code=$1 LIMIT 1", [body.selectedCourse])];
                        case 7:
                            _a = _d.sent();
                            _d.label = 8;
                        case 8:
                            course = _a;
                            if (!course.rows[0])
                                throw new common_1.BadRequestException('Selected course not found.');
                            if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
                                throw new common_1.BadRequestException('The course, department, or semester is not active.');
                            }
                            if (course.rows[0].enrollment_deadline) {
                                deadlineEnd = new Date("".concat(String(course.rows[0].enrollment_deadline).slice(0, 10), "T23:59:59.999Z"));
                                if (new Date() > deadlineEnd)
                                    throw new common_2.ConflictException('The enrollment deadline has passed.');
                            }
                            return [4 /*yield*/, client.query("SELECT status FROM enrollments WHERE course_id=$1 AND student_id=$2", [course.rows[0].id, userId])];
                        case 9:
                            existing = _d.sent();
                            if (!(!existing.rows.length || existing.rows[0].status !== 'ACTIVE')) return [3 /*break*/, 11];
                            return [4 /*yield*/, client.query("SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'", [course.rows[0].id])];
                        case 10:
                            activeCount = _d.sent();
                            if (Number(activeCount.rows[0].count) >= Number(course.rows[0].capacity)) {
                                throw new common_2.ConflictException('This course has reached its enrollment capacity.');
                            }
                            _d.label = 11;
                        case 11: return [4 /*yield*/, client.query("\n        INSERT INTO student_enrollments (\n          user_id, student_id, first_name, last_name, email, phone, date_of_birth, gender, nationality,\n          address, city, state, postal_code, country, department, program, selected_course, enrollment_year, enrollment_type,\n          guardian_name, guardian_phone, guardian_relation, previous_school, previous_qualification,\n          emergency_contact, emergency_phone, medical_information\n        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)\n        RETURNING *", [userId, registrationNumber, body.firstName, body.lastName, body.email, body.phone,
                                body.dateOfBirth, body.gender, body.nationality, body.address, body.city, body.state, body.postalCode,
                                body.country, body.department, body.program, body.selectedCourse, body.enrollmentYear, body.enrollmentType || 'Undergraduate',
                                body.guardianName, body.guardianPhone, body.guardianRelation, body.previousSchool,
                                body.previousQualification, body.emergencyContact, body.emergencyPhone, body.medicalInformation || ''])];
                        case 12:
                            result = _d.sent();
                            return [4 /*yield*/, client.query("\n        INSERT INTO enrollments(course_id,student_id,status)\n        VALUES ($1,$2,'ACTIVE')\n        ON CONFLICT (course_id,student_id) DO UPDATE SET status='ACTIVE',updated_at=CURRENT_TIMESTAMP", [course.rows[0].id, userId])];
                        case 13:
                            _d.sent();
                            return [4 /*yield*/, client.query('UPDATE users SET registration_number=COALESCE(registration_number,$1),updated_at=CURRENT_TIMESTAMP WHERE id=$2', [registrationNumber, userId])];
                        case 14:
                            _d.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 15:
                            _d.sent();
                            return [2 /*return*/, result.rows[0]];
                        case 16:
                            error_1 = _d.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 17:
                            _d.sent();
                            throw error_1;
                        case 18:
                            client.release();
                            return [7 /*endfinally*/];
                        case 19: return [2 /*return*/];
                    }
                });
            });
        };
        UsersController_1.prototype.updateEnrollment = function (id, request, body) {
            return __awaiter(this, void 0, void 0, function () {
                var roles, isStudent, owned, fields, entries, assignments, values, result;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            roles = ((_a = request.authUser) === null || _a === void 0 ? void 0 : _a.roles) || [];
                            isStudent = roles.some(function (role) { return /^Student$/i.test(role); });
                            if (!isStudent) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.pool.query('SELECT id FROM student_enrollments WHERE id=$1 AND user_id=$2', [id, (_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id])];
                        case 1:
                            owned = _d.sent();
                            if (!owned.rows[0])
                                throw new common_1.ForbiddenException('You can only update your own enrollment.');
                            _d.label = 2;
                        case 2:
                            fields = {
                                studentId: 'student_id', firstName: 'first_name', lastName: 'last_name', email: 'email',
                                phone: 'phone', dateOfBirth: 'date_of_birth', gender: 'gender', nationality: 'nationality',
                                address: 'address', city: 'city', state: 'state', postalCode: 'postal_code', country: 'country',
                                department: 'department', program: 'program', selectedCourse: 'selected_course', enrollmentYear: 'enrollment_year',
                                enrollmentType: 'enrollment_type', guardianName: 'guardian_name', guardianPhone: 'guardian_phone',
                                guardianRelation: 'guardian_relation', previousSchool: 'previous_school',
                                previousQualification: 'previous_qualification', emergencyContact: 'emergency_contact',
                                emergencyPhone: 'emergency_phone', medicalInformation: 'medical_information', status: 'status',
                            };
                            entries = Object.entries(fields).filter(function (_a) {
                                var key = _a[0];
                                return key in body;
                            });
                            if (!entries.length)
                                throw new common_1.BadRequestException('No enrollment fields supplied.');
                            assignments = entries.map(function (_a, index) {
                                var column = _a[1];
                                return "".concat(column, "=$").concat(index + 1);
                            });
                            values = entries.map(function (_a) {
                                var key = _a[0];
                                return body[key];
                            });
                            return [4 /*yield*/, this.pool.query("UPDATE student_enrollments SET ".concat(assignments.join(', '), ", updated_at=CURRENT_TIMESTAMP\n       WHERE id=$").concat(values.length + 1, " RETURNING *"), __spreadArray(__spreadArray([], values, true), [id], false))];
                        case 3:
                            result = _d.sent();
                            if (!(body.studentId && ((_c = result.rows[0]) === null || _c === void 0 ? void 0 : _c.user_id))) return [3 /*break*/, 5];
                            return [4 /*yield*/, this.pool.query("UPDATE users SET registration_number=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2", [body.studentId, result.rows[0].user_id])];
                        case 4:
                            _d.sent();
                            _d.label = 5;
                        case 5: return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        UsersController_1.prototype.deleteEnrollment = function (id, userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.requireAdministrator(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.pool.query('DELETE FROM student_enrollments WHERE id=$1 RETURNING id', [id])];
                        case 2:
                            result = _a.sent();
                            if (!result.rows[0])
                                throw new common_1.BadRequestException('Enrollment not found.');
                            return [2 /*return*/, { deleted: true, id: result.rows[0].id }];
                    }
                });
            });
        };
        UsersController_1.prototype.getDatabaseModels = function () {
            return __awaiter(this, void 0, void 0, function () {
                var tables, models, _i, _a, name_1, count;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.pool.query("\n      SELECT tablename AS name\n      FROM pg_tables\n      WHERE schemaname = 'public'\n      ORDER BY tablename")];
                        case 1:
                            tables = _b.sent();
                            models = [];
                            _i = 0, _a = tables.rows;
                            _b.label = 2;
                        case 2:
                            if (!(_i < _a.length)) return [3 /*break*/, 5];
                            name_1 = _a[_i].name;
                            if (!/^[a-z_][a-z0-9_]*$/i.test(name_1))
                                return [3 /*break*/, 4];
                            return [4 /*yield*/, this.pool.query("SELECT count(*)::int AS count FROM \"".concat(name_1, "\""))];
                        case 3:
                            count = _b.sent();
                            models.push({ name: name_1, count: count.rows[0].count });
                            _b.label = 4;
                        case 4:
                            _i++;
                            return [3 /*break*/, 2];
                        case 5: return [2 /*return*/, { database: 'unilearn', models: models }];
                    }
                });
            });
        };
        UsersController_1.prototype.getUsers = function () {
            return this.pool.query("SELECT u.id,u.email,u.display_name,u.status,u.created_at,\n      COALESCE(array_agg(r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::text[]) AS roles\n      FROM users u LEFT JOIN user_roles ur ON ur.user_id=u.id LEFT JOIN roles r ON r.id=ur.role_id\n      GROUP BY u.id ORDER BY u.created_at DESC").then(function (r) { return r.rows; });
        };
        UsersController_1.prototype.createUser = function (request, body) {
            return __awaiter(this, void 0, void 0, function () {
                var client, passwordHash, registrationNumber, sequence, user, role, error_2;
                var _a, _b, _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            if (!((_a = body.email) === null || _a === void 0 ? void 0 : _a.trim()) || !((_b = body.displayName) === null || _b === void 0 ? void 0 : _b.trim()) || !body.password || !((_c = body.role) === null || _c === void 0 ? void 0 : _c.trim()))
                                throw new common_1.BadRequestException('Email, display name, password, and role are required.');
                            return [4 /*yield*/, this.pool.connect()];
                        case 1:
                            client = _e.sent();
                            _e.label = 2;
                        case 2:
                            _e.trys.push([2, 12, 14, 15]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _e.sent();
                            return [4 /*yield*/, bcryptjs_1.default.hash(body.password, 12)];
                        case 4:
                            passwordHash = _e.sent();
                            registrationNumber = null;
                            if (!(body.role === 'Student')) return [3 /*break*/, 6];
                            return [4 /*yield*/, client.query("SELECT nextval('student_registration_seq')::bigint AS number")];
                        case 5:
                            sequence = _e.sent();
                            registrationNumber = "UL-".concat(new Date().getFullYear(), "-").concat(String(Number(sequence.rows[0].number)).padStart(5, '0'));
                            _e.label = 6;
                        case 6: return [4 /*yield*/, client.query("INSERT INTO users(email,password_hash,display_name,status,registration_number) VALUES ($1,$2,$3,'ACTIVE',$4) RETURNING id,email,display_name,status,registration_number,created_at", [body.email.trim().toLowerCase(), passwordHash, body.displayName.trim(), registrationNumber])];
                        case 7:
                            user = _e.sent();
                            return [4 /*yield*/, client.query('SELECT id FROM roles WHERE name=$1', [body.role])];
                        case 8:
                            role = _e.sent();
                            if (!role.rows[0])
                                throw new common_1.BadRequestException('Role does not exist.');
                            return [4 /*yield*/, client.query('INSERT INTO user_roles(user_id,role_id) VALUES ($1,$2)', [user.rows[0].id, role.rows[0].id])];
                        case 9:
                            _e.sent();
                            return [4 /*yield*/, client.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n        VALUES ($1,'USER_CREATED','user',$2,$3)", [(_d = request.authUser) === null || _d === void 0 ? void 0 : _d.id, user.rows[0].id, { role: body.role }])];
                        case 10:
                            _e.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 11:
                            _e.sent();
                            return [2 /*return*/, user.rows[0]];
                        case 12:
                            error_2 = _e.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 13:
                            _e.sent();
                            throw error_2;
                        case 14:
                            client.release();
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            });
        };
        UsersController_1.prototype.updateUser = function (id, request, body) {
            return __awaiter(this, void 0, void 0, function () {
                var passwordHash, result;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.requireAdministrator((_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id)];
                        case 1:
                            _d.sent();
                            passwordHash = null;
                            if (!body.password) return [3 /*break*/, 3];
                            return [4 /*yield*/, bcryptjs_1.default.hash(body.password, 12)];
                        case 2:
                            passwordHash = _d.sent();
                            _d.label = 3;
                        case 3: return [4 /*yield*/, this.pool.query("UPDATE users SET display_name=COALESCE($1,display_name),\n      email=COALESCE($2,email), status=COALESCE($3,status),\n      password_hash=COALESCE($4,password_hash), updated_at=CURRENT_TIMESTAMP WHERE id=$5\n      RETURNING id,email,display_name,status,created_at,updated_at", [body.displayName || null, ((_b = body.email) === null || _b === void 0 ? void 0 : _b.trim().toLowerCase()) || null, body.status || null, passwordHash, id])];
                        case 4:
                            result = _d.sent();
                            return [4 /*yield*/, this.pool.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'USER_UPDATED','user',$2,$3)", [(_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id, id, { status: body.status || null }])];
                        case 5:
                            _d.sent();
                            return [2 /*return*/, result.rows[0]];
                    }
                });
            });
        };
        return UsersController_1;
    }());
    __setFunctionName(_classThis, "UsersController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _myProfile_decorators = [(0, common_1.Get)('profile/me'), (0, auth_decorators_1.Roles)('Student')];
        _getStudents_decorators = [(0, common_1.Get)('students'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _getStudentProfile_decorators = [(0, common_1.Get)('students/:id/profile'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _getTeacherProfile_decorators = [(0, common_1.Get)(':id/profile'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _getEnrollments_decorators = [(0, common_1.Get)('enrollments'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _getTeacherDepartmentRequests_decorators = [(0, common_1.Get)('teacher-department-requests')];
        _reviewTeacherDepartmentRequest_decorators = [(0, common_1.Patch)('teacher-department-requests/:id')];
        _createEnrollment_decorators = [(0, common_1.Post)('enrollments'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Student')];
        _updateEnrollment_decorators = [(0, common_1.Patch)('enrollments/:id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Student')];
        _deleteEnrollment_decorators = [(0, common_1.Delete)('enrollments/:id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _getDatabaseModels_decorators = [(0, common_1.Get)('database/models')];
        _getUsers_decorators = [(0, common_1.Get)()];
        _createUser_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _updateUser_decorators = [(0, common_1.Patch)(':id')];
        __esDecorate(_classThis, null, _myProfile_decorators, { kind: "method", name: "myProfile", static: false, private: false, access: { has: function (obj) { return "myProfile" in obj; }, get: function (obj) { return obj.myProfile; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getStudents_decorators, { kind: "method", name: "getStudents", static: false, private: false, access: { has: function (obj) { return "getStudents" in obj; }, get: function (obj) { return obj.getStudents; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getStudentProfile_decorators, { kind: "method", name: "getStudentProfile", static: false, private: false, access: { has: function (obj) { return "getStudentProfile" in obj; }, get: function (obj) { return obj.getStudentProfile; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getTeacherProfile_decorators, { kind: "method", name: "getTeacherProfile", static: false, private: false, access: { has: function (obj) { return "getTeacherProfile" in obj; }, get: function (obj) { return obj.getTeacherProfile; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getEnrollments_decorators, { kind: "method", name: "getEnrollments", static: false, private: false, access: { has: function (obj) { return "getEnrollments" in obj; }, get: function (obj) { return obj.getEnrollments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getTeacherDepartmentRequests_decorators, { kind: "method", name: "getTeacherDepartmentRequests", static: false, private: false, access: { has: function (obj) { return "getTeacherDepartmentRequests" in obj; }, get: function (obj) { return obj.getTeacherDepartmentRequests; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _reviewTeacherDepartmentRequest_decorators, { kind: "method", name: "reviewTeacherDepartmentRequest", static: false, private: false, access: { has: function (obj) { return "reviewTeacherDepartmentRequest" in obj; }, get: function (obj) { return obj.reviewTeacherDepartmentRequest; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createEnrollment_decorators, { kind: "method", name: "createEnrollment", static: false, private: false, access: { has: function (obj) { return "createEnrollment" in obj; }, get: function (obj) { return obj.createEnrollment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _updateEnrollment_decorators, { kind: "method", name: "updateEnrollment", static: false, private: false, access: { has: function (obj) { return "updateEnrollment" in obj; }, get: function (obj) { return obj.updateEnrollment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _deleteEnrollment_decorators, { kind: "method", name: "deleteEnrollment", static: false, private: false, access: { has: function (obj) { return "deleteEnrollment" in obj; }, get: function (obj) { return obj.deleteEnrollment; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getDatabaseModels_decorators, { kind: "method", name: "getDatabaseModels", static: false, private: false, access: { has: function (obj) { return "getDatabaseModels" in obj; }, get: function (obj) { return obj.getDatabaseModels; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getUsers_decorators, { kind: "method", name: "getUsers", static: false, private: false, access: { has: function (obj) { return "getUsers" in obj; }, get: function (obj) { return obj.getUsers; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createUser_decorators, { kind: "method", name: "createUser", static: false, private: false, access: { has: function (obj) { return "createUser" in obj; }, get: function (obj) { return obj.createUser; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _updateUser_decorators, { kind: "method", name: "updateUser", static: false, private: false, access: { has: function (obj) { return "updateUser" in obj; }, get: function (obj) { return obj.updateUser; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        UsersController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return UsersController = _classThis;
}();
exports.UsersController = UsersController;
