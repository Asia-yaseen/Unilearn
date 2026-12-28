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
exports.CoursesController = exports.SemestersController = exports.DepartmentsController = void 0;
var common_1 = require("@nestjs/common");
var common_2 = require("@nestjs/common");
var auth_decorators_1 = require("../../auth/auth.decorators");
var DepartmentsController = function () {
    var _classDecorators = [(0, common_1.Controller)('departments')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _list_decorators;
    var _create_decorators;
    var _associated_decorators;
    var _update_decorators;
    var _delete_decorators;
    var DepartmentsController = _classThis = /** @class */ (function () {
        function DepartmentsController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        DepartmentsController_1.prototype.list = function () { return this.db.query('SELECT * FROM departments ORDER BY name').then(function (r) { return r.rows; }); };
        DepartmentsController_1.prototype.create = function (request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a, _b, _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            if (!((_a = b.name) === null || _a === void 0 ? void 0 : _a.trim()) || !((_b = b.code) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Name and code are required.');
                            return [4 /*yield*/, this.db.query("INSERT INTO departments(name, code, description, status)\n      VALUES ($1,$2,$3,$4) RETURNING *", [b.name.trim(), b.code.trim().toUpperCase(), ((_c = b.description) === null || _c === void 0 ? void 0 : _c.trim()) || '', b.status || 'ACTIVE'])];
                        case 1:
                            r = _e.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'DEPARTMENT_CREATED','department',$2,$3)", [(_d = request.authUser) === null || _d === void 0 ? void 0 : _d.id, r.rows[0].id, { code: b.code }])];
                        case 2:
                            _e.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        DepartmentsController_1.prototype.associated = function (id) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, courses, teachers, students;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, Promise.all([
                                this.db.query('SELECT id, code, title, status FROM courses WHERE department_id=$1 ORDER BY title', [id]),
                                this.db.query("SELECT DISTINCT u.id,u.display_name,u.email,u.status FROM course_teachers ct\n        JOIN courses c ON c.id=ct.course_id JOIN users u ON u.id=ct.user_id\n        WHERE c.department_id=$1 ORDER BY u.display_name", [id]),
                                this.db.query("SELECT DISTINCT u.id,u.display_name,u.email,u.status FROM enrollments e\n        JOIN courses c ON c.id=e.course_id JOIN users u ON u.id=e.student_id\n        WHERE c.department_id=$1 ORDER BY u.display_name", [id]),
                            ])];
                        case 1:
                            _a = _b.sent(), courses = _a[0], teachers = _a[1], students = _a[2];
                            return [2 /*return*/, { courses: courses.rows, teachers: teachers.rows, students: students.rows }];
                    }
                });
            });
        };
        DepartmentsController_1.prototype.update = function (id, request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a, _b, _c, _d, _e;
                return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0: return [4 /*yield*/, this.db.query("UPDATE departments SET name=COALESCE($1,name), code=COALESCE($2,code),\n      description=COALESCE($3,description), status=COALESCE($4,status), updated_at=CURRENT_TIMESTAMP WHERE id=$5 RETURNING *", [((_a = b.name) === null || _a === void 0 ? void 0 : _a.trim()) || null, ((_b = b.code) === null || _b === void 0 ? void 0 : _b.toUpperCase()) || null, (_d = (_c = b.description) === null || _c === void 0 ? void 0 : _c.trim()) !== null && _d !== void 0 ? _d : null, b.status || null, id])];
                        case 1:
                            r = _f.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'DEPARTMENT_UPDATED','department',$2,$3)", [(_e = request.authUser) === null || _e === void 0 ? void 0 : _e.id, id, { status: b.status || null }])];
                        case 2:
                            _f.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        DepartmentsController_1.prototype.delete = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var linked, r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query('SELECT 1 FROM courses WHERE department_id=$1 LIMIT 1', [id])];
                        case 1:
                            linked = _b.sent();
                            if (linked.rows.length)
                                throw new common_1.BadRequestException('Department cannot be deleted while courses are linked.');
                            return [4 /*yield*/, this.db.query('DELETE FROM departments WHERE id=$1 RETURNING id', [id])];
                        case 2:
                            r = _b.sent();
                            if (!r.rows[0])
                                throw new common_1.BadRequestException('Department not found.');
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'DEPARTMENT_DELETED','department',$2,'{}')", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id, id])];
                        case 3:
                            _b.sent();
                            return [2 /*return*/, { deleted: true, id: r.rows[0].id }];
                    }
                });
            });
        };
        return DepartmentsController_1;
    }());
    __setFunctionName(_classThis, "DepartmentsController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _list_decorators = [(0, common_1.Get)(), (0, auth_decorators_1.Public)()];
        _create_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _associated_decorators = [(0, common_1.Get)(':id/associated')];
        _update_decorators = [(0, common_1.Patch)(':id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _delete_decorators = [(0, common_1.Delete)(':id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        __esDecorate(_classThis, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: function (obj) { return "list" in obj; }, get: function (obj) { return obj.list; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _associated_decorators, { kind: "method", name: "associated", static: false, private: false, access: { has: function (obj) { return "associated" in obj; }, get: function (obj) { return obj.associated; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: function (obj) { return "update" in obj; }, get: function (obj) { return obj.update; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: function (obj) { return "delete" in obj; }, get: function (obj) { return obj.delete; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        DepartmentsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return DepartmentsController = _classThis;
}();
exports.DepartmentsController = DepartmentsController;
var SemestersController = function () {
    var _classDecorators = [(0, common_1.Controller)('semesters')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _list_decorators;
    var _create_decorators;
    var _update_decorators;
    var _delete_decorators;
    var SemestersController = _classThis = /** @class */ (function () {
        function SemestersController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        SemestersController_1.prototype.list = function () { return this.db.query('SELECT * FROM semesters ORDER BY starts_on DESC').then(function (r) { return r.rows; }); };
        SemestersController_1.prototype.create = function (request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!((_a = b.name) === null || _a === void 0 ? void 0 : _a.trim()) || !b.startsOn || !b.endsOn)
                                throw new common_1.BadRequestException('Name, start date, and end date are required.');
                            if (b.endsOn <= b.startsOn)
                                throw new common_1.BadRequestException('End date must be after start date.');
                            return [4 /*yield*/, this.db.query("INSERT INTO semesters(name, starts_on, ends_on, academic_year, semester_number, enrollment_deadline, status)\n      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *", [b.name.trim(), b.startsOn, b.endsOn, ((_b = b.academicYear) === null || _b === void 0 ? void 0 : _b.trim()) || null, b.semesterNumber || null, b.enrollmentDeadline || null, b.status || 'ACTIVE'])];
                        case 1:
                            r = _d.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'SEMESTER_CREATED','semester',$2,$3)", [(_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id, r.rows[0].id, { status: b.status || 'ACTIVE' }])];
                        case 2:
                            _d.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        SemestersController_1.prototype.update = function (id, request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.db.query("UPDATE semesters SET name=COALESCE($1,name), starts_on=COALESCE($2,starts_on),\n      ends_on=COALESCE($3,ends_on), academic_year=COALESCE($4,academic_year), semester_number=COALESCE($5,semester_number),\n      enrollment_deadline=COALESCE($6,enrollment_deadline), status=COALESCE($7,status), updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *", [((_a = b.name) === null || _a === void 0 ? void 0 : _a.trim()) || null, b.startsOn || null, b.endsOn || null, ((_b = b.academicYear) === null || _b === void 0 ? void 0 : _b.trim()) || null, b.semesterNumber || null, b.enrollmentDeadline || null, b.status || null, id])];
                        case 1:
                            r = _d.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'SEMESTER_UPDATED','semester',$2,$3)", [(_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id, id, { status: b.status || null }])];
                        case 2:
                            _d.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        SemestersController_1.prototype.delete = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var linked, r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query('SELECT 1 FROM courses WHERE semester_id=$1 LIMIT 1', [id])];
                        case 1:
                            linked = _b.sent();
                            if (linked.rows.length)
                                throw new common_1.BadRequestException('Semester cannot be deleted while courses are linked.');
                            return [4 /*yield*/, this.db.query('DELETE FROM semesters WHERE id=$1 RETURNING id', [id])];
                        case 2:
                            r = _b.sent();
                            if (!r.rows[0])
                                throw new common_1.BadRequestException('Semester not found.');
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'SEMESTER_DELETED','semester',$2,'{}')", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id, id])];
                        case 3:
                            _b.sent();
                            return [2 /*return*/, { deleted: true, id: r.rows[0].id }];
                    }
                });
            });
        };
        return SemestersController_1;
    }());
    __setFunctionName(_classThis, "SemestersController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _list_decorators = [(0, common_1.Get)(), (0, auth_decorators_1.Public)()];
        _create_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _update_decorators = [(0, common_1.Patch)(':id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _delete_decorators = [(0, common_1.Delete)(':id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        __esDecorate(_classThis, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: function (obj) { return "list" in obj; }, get: function (obj) { return obj.list; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: function (obj) { return "update" in obj; }, get: function (obj) { return obj.update; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: function (obj) { return "delete" in obj; }, get: function (obj) { return obj.delete; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        SemestersController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return SemestersController = _classThis;
}();
exports.SemestersController = SemestersController;
var CoursesController = function () {
    var _classDecorators = [(0, common_1.Controller)('courses')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _listOfferings_decorators;
    var _myEnrollments_decorators;
    var _list_decorators;
    var _find_decorators;
    var _create_decorators;
    var _update_decorators;
    var _delete_decorators;
    var _assignTeacher_decorators;
    var _unassignTeacher_decorators;
    var _listTeachers_decorators;
    var _enroll_decorators;
    var _listEnrollments_decorators;
    var _withdraw_decorators;
    var _joinWaitlist_decorators;
    var _leaveWaitlist_decorators;
    var _myWaitlist_decorators;
    var CoursesController = _classThis = /** @class */ (function () {
        function CoursesController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        CoursesController_1.prototype.listOfferings = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var roles, isAdmin, isTeacher;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    roles = ((_a = request.authUser) === null || _a === void 0 ? void 0 : _a.roles) || [];
                    isAdmin = roles.some(function (role) { return /^(Admin|Administrator)$/i.test(role); });
                    isTeacher = roles.some(function (role) { return /^Teacher$/i.test(role); });
                    if (isTeacher && !isAdmin) {
                        return [2 /*return*/, this.db.query("\n        SELECT c.*, d.name AS department_name, s.name AS semester_name,\n          s.starts_on,s.ends_on,s.status AS semester_status,\n          s.enrollment_deadline,\n          c.capacity,\n          (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count,\n          true AS is_assigned\n        FROM course_teachers ct\n        JOIN courses c ON c.id=ct.course_id\n        JOIN departments d ON d.id=c.department_id\n        JOIN semesters s ON s.id=c.semester_id\n        WHERE ct.user_id=$1\n        ORDER BY s.starts_on DESC,c.code", [(_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id]).then(function (r) { return r.rows; })];
                    }
                    if (roles.some(function (role) { return /^Student$/i.test(role); }) && !isAdmin) {
                        return [2 /*return*/, this.db.query("\n        SELECT c.*, d.name AS department_name, s.name AS semester_name,\n          s.starts_on,s.ends_on,s.status AS semester_status,\n          s.enrollment_deadline,c.capacity,\n          e.status AS enrollment_status,e.created_at AS enrollment_created_at\n        FROM enrollments e\n        JOIN courses c ON c.id=e.course_id\n        JOIN departments d ON d.id=c.department_id\n        JOIN semesters s ON s.id=c.semester_id\n        WHERE e.student_id=$1\n        ORDER BY s.starts_on DESC,c.code", [(_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id]).then(function (r) { return r.rows; })];
                    }
                    return [2 /*return*/, this.db.query("\n      SELECT c.*, d.name AS department_name, s.name AS semester_name,\n        s.starts_on,s.ends_on,s.status AS semester_status,\n        s.enrollment_deadline,c.capacity,\n        (SELECT count(*)::int FROM course_teachers ct WHERE ct.course_id=c.id) AS teacher_count,\n        (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count\n      FROM courses c\n      JOIN departments d ON d.id=c.department_id\n      JOIN semesters s ON s.id=c.semester_id\n      ORDER BY s.starts_on DESC,c.code").then(function (r) { return r.rows; })];
                });
            });
        };
        CoursesController_1.prototype.myEnrollments = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a;
                return __generator(this, function (_b) {
                    return [2 /*return*/, this.db.query("\n      SELECT e.id,e.status,e.created_at,e.updated_at,\n        c.id AS course_id,c.code,c.title,c.description,c.status AS course_status,\n        d.name AS department_name,s.name AS semester_name,s.starts_on,s.ends_on\n      FROM enrollments e\n      JOIN courses c ON c.id=e.course_id\n      JOIN departments d ON d.id=c.department_id\n      JOIN semesters s ON s.id=c.semester_id\n      WHERE e.student_id=$1\n      ORDER BY e.created_at DESC", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id]).then(function (r) { return r.rows; })];
                });
            });
        };
        CoursesController_1.prototype.requireAdministrator = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!userId)
                                throw new common_1.ForbiddenException('Administrator access is required.');
                            return [4 /*yield*/, this.db.query("\n      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id\n      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator')", [userId])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows.length)
                                throw new common_1.ForbiddenException('Administrator access is required.');
                            return [2 /*return*/];
                    }
                });
            });
        };
        CoursesController_1.prototype.list = function () {
            return this.db.query("SELECT c.*, d.name AS department_name, s.name AS semester_name,\n    s.enrollment_deadline,\n    (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count\n    FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id\n    WHERE c.status='ACTIVE' AND d.status='ACTIVE' AND s.status='ACTIVE'\n    ORDER BY c.title").then(function (r) { return r.rows; });
        };
        CoursesController_1.prototype.find = function (id) {
            return this.db.query('SELECT c.*, d.name AS department_name, s.name AS semester_name FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id WHERE c.id=$1', [id]).then(function (r) { return r.rows[0]; });
        };
        CoursesController_1.prototype.create = function (request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var capacity, r;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!b.departmentId || !b.semesterId || !((_a = b.code) === null || _a === void 0 ? void 0 : _a.trim()) || !((_b = b.title) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Department, semester, code, and title are required.');
                            capacity = b.capacity === undefined ? 60 : Number(b.capacity);
                            if (!Number.isInteger(capacity) || capacity <= 0)
                                throw new common_1.BadRequestException('Course capacity must be a positive whole number.');
                            return [4 /*yield*/, this.db.query("INSERT INTO courses(department_id, semester_id, code, title, description, capacity)\n      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *", [b.departmentId, b.semesterId, b.code.trim().toUpperCase(), b.title.trim(), b.description || '', capacity])];
                        case 1:
                            r = _d.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'COURSE_CREATED','course',$2,$3)", [(_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id, r.rows[0].id, { code: b.code }])];
                        case 2:
                            _d.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        CoursesController_1.prototype.update = function (id, request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var capacity, r;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (b.capacity !== undefined) {
                                capacity = Number(b.capacity);
                                if (!Number.isInteger(capacity) || capacity <= 0)
                                    throw new common_1.BadRequestException('Course capacity must be a positive whole number.');
                            }
                            return [4 /*yield*/, this.db.query("UPDATE courses SET code=COALESCE($1,code), title=COALESCE($2,title),\n      description=COALESCE($3,description), status=COALESCE($4,status),\n      department_id=COALESCE($5,department_id), semester_id=COALESCE($6,semester_id),\n      capacity=COALESCE($7,capacity),\n      updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *", [(_a = b.code) === null || _a === void 0 ? void 0 : _a.trim().toUpperCase(), b.title, b.description, b.status, b.departmentId, b.semesterId, b.capacity === undefined ? null : Number(b.capacity), id])];
                        case 1:
                            r = _c.sent();
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'COURSE_UPDATED','course',$2,$3)", [(_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id, id, { status: b.status || null }])];
                        case 2:
                            _c.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        CoursesController_1.prototype.delete = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var linked, r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 LIMIT 1", [id])];
                        case 1:
                            linked = _b.sent();
                            if (linked.rows.length)
                                throw new common_1.BadRequestException('Course cannot be deleted while student enrollments exist.');
                            return [4 /*yield*/, this.db.query('DELETE FROM courses WHERE id=$1 RETURNING id', [id])];
                        case 2:
                            r = _b.sent();
                            if (!r.rows[0])
                                throw new common_1.BadRequestException('Course not found.');
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'COURSE_DELETED','course',$2,'{}')", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id, id])];
                        case 3:
                            _b.sent();
                            return [2 /*return*/, { deleted: true, id: r.rows[0].id }];
                    }
                });
            });
        };
        CoursesController_1.prototype.assignTeacher = function (courseId, userId, b) {
            return __awaiter(this, void 0, void 0, function () {
                var course, account, eligible, legacyTeacher, administrator;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!b.userId)
                                throw new common_1.BadRequestException('Select an account to assign.');
                            return [4 /*yield*/, this.db.query("\n      SELECT c.id,c.department_id,c.status,d.status AS department_status,s.status AS semester_status\n      FROM courses c\n      JOIN departments d ON d.id=c.department_id\n      JOIN semesters s ON s.id=c.semester_id\n      WHERE c.id=$1", [courseId])];
                        case 1:
                            course = _a.sent();
                            if (!course.rows.length)
                                throw new common_1.BadRequestException('Course not found.');
                            if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
                                throw new common_1.BadRequestException('The course, department, or semester is not active.');
                            }
                            return [4 /*yield*/, this.db.query("\n      SELECT u.status FROM users u\n      JOIN user_roles ur ON ur.user_id=u.id\n      JOIN roles r ON r.id=ur.role_id\n      WHERE u.id=$1 AND r.name='Teacher'", [b.userId])];
                        case 2:
                            account = _a.sent();
                            if (!account.rows.length)
                                throw new common_1.BadRequestException('The selected account is not a Teacher.');
                            if (account.rows[0].status !== 'ACTIVE')
                                throw new common_1.BadRequestException('The selected Teacher account is inactive.');
                            return [4 /*yield*/, this.db.query("\n      SELECT 1 FROM courses c\n      JOIN teacher_department_requests tdr ON tdr.department_id=c.department_id AND tdr.status='APPROVED'\n      JOIN user_roles ur ON ur.user_id=tdr.teacher_id\n      JOIN roles r ON r.id=ur.role_id AND r.name='Teacher'\n      WHERE c.id=$1 AND tdr.teacher_id=$2", [courseId, b.userId])];
                        case 3:
                            eligible = _a.sent();
                            return [4 /*yield*/, this.db.query("\n      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id\n      WHERE ur.user_id=$1 AND r.name='Teacher'\n        AND NOT EXISTS (SELECT 1 FROM teacher_department_requests tdr WHERE tdr.teacher_id=$1)", [b.userId])];
                        case 4:
                            legacyTeacher = _a.sent();
                            return [4 /*yield*/, this.db.query("\n      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id\n      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator')", [b.userId])];
                        case 5:
                            administrator = _a.sent();
                            if (!eligible.rows.length && !legacyTeacher.rows.length && !administrator.rows.length)
                                throw new common_1.BadRequestException('Teacher must be approved for this course department.');
                            return [4 /*yield*/, this.db.query('INSERT INTO course_teachers(course_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [courseId, b.userId])];
                        case 6:
                            _a.sent();
                            return [2 /*return*/, { courseId: courseId, userId: b.userId }];
                    }
                });
            });
        };
        CoursesController_1.prototype.unassignTeacher = function (courseId, teacherId, userId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.requireAdministrator(userId)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.db.query('DELETE FROM course_teachers WHERE course_id=$1 AND user_id=$2', [courseId, teacherId])];
                        case 2:
                            _a.sent();
                            return [2 /*return*/, { courseId: courseId, teacherId: teacherId }];
                    }
                });
            });
        };
        CoursesController_1.prototype.listTeachers = function (courseId) {
            return this.db.query("SELECT u.* FROM course_teachers ct JOIN users u ON u.id=ct.user_id WHERE ct.course_id=$1", [courseId]).then(function (r) { return r.rows; });
        };
        CoursesController_1.prototype.enroll = function (courseId, request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var studentId, client, student, course, deadlineEnd, existing, enrolled, r, error_1;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            studentId = ((_b = (_a = request.authUser) === null || _a === void 0 ? void 0 : _a.roles) === null || _b === void 0 ? void 0 : _b.some(function (role) { return /^Student$/i.test(role); }))
                                ? request.authUser.id
                                : b.studentId;
                            if (!studentId)
                                throw new common_1.BadRequestException('Select a student.');
                            return [4 /*yield*/, this.db.connect()];
                        case 1:
                            client = _c.sent();
                            _c.label = 2;
                        case 2:
                            _c.trys.push([2, 11, 13, 14]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _c.sent();
                            return [4 /*yield*/, client.query("\n        SELECT u.id,u.status FROM users u\n        JOIN user_roles ur ON ur.user_id=u.id\n        JOIN roles r ON r.id=ur.role_id\n        WHERE u.id=$1 AND r.name='Student'", [studentId])];
                        case 4:
                            student = _c.sent();
                            if (!student.rows.length)
                                throw new common_1.BadRequestException('The selected account is not a Student.');
                            if (student.rows[0].status !== 'ACTIVE')
                                throw new common_1.BadRequestException('The selected Student account is inactive.');
                            return [4 /*yield*/, client.query("\n        SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline\n        FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id\n        WHERE c.id=$1 FOR UPDATE OF c", [courseId])];
                        case 5:
                            course = _c.sent();
                            if (!course.rows.length)
                                throw new common_1.BadRequestException('Course not found.');
                            if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
                                throw new common_1.BadRequestException('The course, department, or semester is not active.');
                            }
                            if (course.rows[0].enrollment_deadline) {
                                deadlineEnd = new Date("".concat(String(course.rows[0].enrollment_deadline).slice(0, 10), "T23:59:59.999Z"));
                                if (new Date() > deadlineEnd)
                                    throw new common_2.ConflictException('The enrollment deadline has passed.');
                            }
                            return [4 /*yield*/, client.query("SELECT status FROM enrollments WHERE course_id=$1 AND student_id=$2", [courseId, studentId])];
                        case 6:
                            existing = _c.sent();
                            if (!(!existing.rows.length || existing.rows[0].status !== 'ACTIVE')) return [3 /*break*/, 8];
                            return [4 /*yield*/, client.query("SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'", [courseId])];
                        case 7:
                            enrolled = _c.sent();
                            if (Number(enrolled.rows[0].count) >= Number(course.rows[0].capacity)) {
                                throw new common_2.ConflictException('This course has reached its enrollment capacity.');
                            }
                            _c.label = 8;
                        case 8: return [4 /*yield*/, client.query("\n        INSERT INTO enrollments(course_id,student_id,status)\n        VALUES ($1,$2,'ACTIVE')\n        ON CONFLICT (course_id,student_id) DO UPDATE\n        SET status='ACTIVE',updated_at=CURRENT_TIMESTAMP\n        RETURNING *", [courseId, studentId])];
                        case 9:
                            r = _c.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 10:
                            _c.sent();
                            return [2 /*return*/, r.rows[0]];
                        case 11:
                            error_1 = _c.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 12:
                            _c.sent();
                            throw error_1;
                        case 13:
                            client.release();
                            return [7 /*endfinally*/];
                        case 14: return [2 /*return*/];
                    }
                });
            });
        };
        CoursesController_1.prototype.listEnrollments = function (courseId) {
            return this.db.query("SELECT e.*, u.email,u.display_name FROM enrollments e JOIN users u ON u.id=e.student_id WHERE e.course_id=$1", [courseId]).then(function (r) { return r.rows; });
        };
        CoursesController_1.prototype.withdraw = function (courseId, request) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      UPDATE enrollments SET status='WITHDRAWN',updated_at=CURRENT_TIMESTAMP\n      WHERE course_id=$1 AND student_id=$2\n      RETURNING *", [courseId, (_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1:
                            r = _b.sent();
                            if (!r.rows[0])
                                throw new common_1.BadRequestException('Enrollment not found.');
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        CoursesController_1.prototype.joinWaitlist = function (courseId, request) {
            return __awaiter(this, void 0, void 0, function () {
                var course, count, r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT c.id,c.capacity,c.status,d.status AS department_status,s.status AS semester_status\n      FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id\n      WHERE c.id=$1", [courseId])];
                        case 1:
                            course = _b.sent();
                            if (!course.rows[0])
                                throw new common_1.BadRequestException('Course not found.');
                            if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
                                throw new common_1.BadRequestException('The course, department, or semester is not active.');
                            }
                            return [4 /*yield*/, this.db.query("SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'", [courseId])];
                        case 2:
                            count = _b.sent();
                            if (Number(count.rows[0].count) < Number(course.rows[0].capacity)) {
                                throw new common_1.BadRequestException('This course is not full.');
                            }
                            return [4 /*yield*/, this.db.query("\n      INSERT INTO course_waitlist(course_id,student_id,status)\n      VALUES ($1,$2,'PENDING')\n      ON CONFLICT(course_id,student_id) DO UPDATE SET status='PENDING',updated_at=CURRENT_TIMESTAMP\n      RETURNING *", [courseId, (_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 3:
                            r = _b.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        CoursesController_1.prototype.leaveWaitlist = function (courseId, request) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      UPDATE course_waitlist SET status='CANCELLED',updated_at=CURRENT_TIMESTAMP\n      WHERE course_id=$1 AND student_id=$2 AND status='PENDING'\n      RETURNING *", [courseId, (_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1:
                            r = _b.sent();
                            if (!r.rows[0])
                                throw new common_1.BadRequestException('Waitlist entry not found.');
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        CoursesController_1.prototype.myWaitlist = function (request) {
            return __awaiter(this, void 0, void 0, function () {
                var _a;
                return __generator(this, function (_b) {
                    return [2 /*return*/, this.db.query("\n      SELECT w.*,c.code,c.title,d.name AS department_name,s.name AS semester_name\n      FROM course_waitlist w\n      JOIN courses c ON c.id=w.course_id\n      JOIN departments d ON d.id=c.department_id\n      JOIN semesters s ON s.id=c.semester_id\n      WHERE w.student_id=$1 AND w.status='PENDING'\n      ORDER BY w.created_at", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id]).then(function (r) { return r.rows; })];
                });
            });
        };
        return CoursesController_1;
    }());
    __setFunctionName(_classThis, "CoursesController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _listOfferings_decorators = [(0, common_1.Get)('offerings'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher', 'Student')];
        _myEnrollments_decorators = [(0, common_1.Get)('my-enrollments'), (0, auth_decorators_1.Roles)('Student')];
        _list_decorators = [(0, common_1.Get)(), (0, auth_decorators_1.Public)()];
        _find_decorators = [(0, common_1.Get)(':courseId'), (0, auth_decorators_1.Public)()];
        _create_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _update_decorators = [(0, common_1.Patch)(':courseId'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _delete_decorators = [(0, common_1.Delete)(':courseId'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _assignTeacher_decorators = [(0, common_1.Post)(':courseId/teachers'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _unassignTeacher_decorators = [(0, common_1.Delete)(':courseId/teachers/:teacherId'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _listTeachers_decorators = [(0, common_1.Get)(':courseId/teachers')];
        _enroll_decorators = [(0, common_1.Post)(':courseId/enrollments'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Student')];
        _listEnrollments_decorators = [(0, common_1.Get)(':courseId/enrollments'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _withdraw_decorators = [(0, common_1.Patch)(':courseId/enrollments/me'), (0, auth_decorators_1.Roles)('Student')];
        _joinWaitlist_decorators = [(0, common_1.Post)(':courseId/waitlist'), (0, auth_decorators_1.Roles)('Student')];
        _leaveWaitlist_decorators = [(0, common_1.Delete)(':courseId/waitlist/me'), (0, auth_decorators_1.Roles)('Student')];
        _myWaitlist_decorators = [(0, common_1.Get)('waitlist/me'), (0, auth_decorators_1.Roles)('Student')];
        __esDecorate(_classThis, null, _listOfferings_decorators, { kind: "method", name: "listOfferings", static: false, private: false, access: { has: function (obj) { return "listOfferings" in obj; }, get: function (obj) { return obj.listOfferings; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _myEnrollments_decorators, { kind: "method", name: "myEnrollments", static: false, private: false, access: { has: function (obj) { return "myEnrollments" in obj; }, get: function (obj) { return obj.myEnrollments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: function (obj) { return "list" in obj; }, get: function (obj) { return obj.list; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _find_decorators, { kind: "method", name: "find", static: false, private: false, access: { has: function (obj) { return "find" in obj; }, get: function (obj) { return obj.find; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: function (obj) { return "update" in obj; }, get: function (obj) { return obj.update; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: function (obj) { return "delete" in obj; }, get: function (obj) { return obj.delete; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _assignTeacher_decorators, { kind: "method", name: "assignTeacher", static: false, private: false, access: { has: function (obj) { return "assignTeacher" in obj; }, get: function (obj) { return obj.assignTeacher; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _unassignTeacher_decorators, { kind: "method", name: "unassignTeacher", static: false, private: false, access: { has: function (obj) { return "unassignTeacher" in obj; }, get: function (obj) { return obj.unassignTeacher; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _listTeachers_decorators, { kind: "method", name: "listTeachers", static: false, private: false, access: { has: function (obj) { return "listTeachers" in obj; }, get: function (obj) { return obj.listTeachers; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _enroll_decorators, { kind: "method", name: "enroll", static: false, private: false, access: { has: function (obj) { return "enroll" in obj; }, get: function (obj) { return obj.enroll; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _listEnrollments_decorators, { kind: "method", name: "listEnrollments", static: false, private: false, access: { has: function (obj) { return "listEnrollments" in obj; }, get: function (obj) { return obj.listEnrollments; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _withdraw_decorators, { kind: "method", name: "withdraw", static: false, private: false, access: { has: function (obj) { return "withdraw" in obj; }, get: function (obj) { return obj.withdraw; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _joinWaitlist_decorators, { kind: "method", name: "joinWaitlist", static: false, private: false, access: { has: function (obj) { return "joinWaitlist" in obj; }, get: function (obj) { return obj.joinWaitlist; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _leaveWaitlist_decorators, { kind: "method", name: "leaveWaitlist", static: false, private: false, access: { has: function (obj) { return "leaveWaitlist" in obj; }, get: function (obj) { return obj.leaveWaitlist; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _myWaitlist_decorators, { kind: "method", name: "myWaitlist", static: false, private: false, access: { has: function (obj) { return "myWaitlist" in obj; }, get: function (obj) { return obj.myWaitlist; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        CoursesController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return CoursesController = _classThis;
}();
exports.CoursesController = CoursesController;
