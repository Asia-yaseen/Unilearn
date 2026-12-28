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
exports.SettingsController = exports.DashboardController = void 0;
var common_1 = require("@nestjs/common");
var auth_decorators_1 = require("../../auth/auth.decorators");
var DashboardController = function () {
    var _classDecorators = [(0, common_1.Controller)('admin/dashboard'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _summary_decorators;
    var DashboardController = _classThis = /** @class */ (function () {
        function DashboardController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        DashboardController_1.prototype.requireAdministrator = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!userId)
                                throw new common_1.ForbiddenException('Administrator access is required.');
                            return [4 /*yield*/, this.db.query("\n      SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id\n      WHERE ur.user_id = $1 AND r.name IN ('Admin', 'Administrator')\n    ", [userId])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows.length)
                                throw new common_1.ForbiddenException('Administrator access is required.');
                            return [2 /*return*/];
                    }
                });
            });
        };
        DashboardController_1.prototype.summary = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, totals, enrollmentStats, attendance, performance;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.requireAdministrator(userId)];
                        case 1:
                            _b.sent();
                            return [4 /*yield*/, Promise.all([
                                    this.db.query("\n        SELECT\n          (SELECT count(*) FROM departments) AS departments,\n          (SELECT count(*) FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='Student') AS students,\n          (SELECT count(*) FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='Teacher' AND u.status='ACTIVE') AS active_teachers,\n          (SELECT count(*) FROM courses WHERE status='ACTIVE') AS courses,\n          (SELECT count(*) FROM semesters) AS semesters,\n          (SELECT count(*) FROM courses WHERE status='ACTIVE') AS active_offerings\n      "),
                                    this.db.query("\n        SELECT status, count(*)::int AS count\n        FROM enrollments GROUP BY status ORDER BY status\n      "),
                                    this.db.query("\n        SELECT ar.status, count(*)::int AS count\n        FROM attendance_records ar GROUP BY ar.status ORDER BY ar.status\n      "),
                                    this.db.query("\n        SELECT count(*)::int AS published_results,\n          COALESCE(round(avg(score / NULLIF(maximum_score, 0) * 100), 1), 0)::float AS average_percentage,\n          COALESCE(round(max(score / NULLIF(maximum_score, 0) * 100), 1), 0)::float AS highest_percentage\n        FROM results WHERE published_at IS NOT NULL\n      "),
                                ])];
                        case 2:
                            _a = _b.sent(), totals = _a[0], enrollmentStats = _a[1], attendance = _a[2], performance = _a[3];
                            return [2 /*return*/, {
                                    totals: {
                                        departments: Number(totals.rows[0].departments),
                                        registeredStudents: Number(totals.rows[0].students),
                                        activeTeachers: Number(totals.rows[0].active_teachers),
                                        courses: Number(totals.rows[0].courses),
                                        semesters: Number(totals.rows[0].semesters),
                                        activeCourseOfferings: Number(totals.rows[0].active_offerings),
                                    },
                                    enrollments: enrollmentStats.rows.map(function (row) { return ({ status: row.status, count: Number(row.count) }); }),
                                    attendance: attendance.rows.map(function (row) { return ({ status: row.status, count: Number(row.count) }); }),
                                    academicPerformance: {
                                        publishedResults: Number(performance.rows[0].published_results),
                                        averagePercentage: Number(performance.rows[0].average_percentage),
                                        highestPercentage: Number(performance.rows[0].highest_percentage),
                                    },
                                }];
                    }
                });
            });
        };
        return DashboardController_1;
    }());
    __setFunctionName(_classThis, "DashboardController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _summary_decorators = [(0, common_1.Get)()];
        __esDecorate(_classThis, null, _summary_decorators, { kind: "method", name: "summary", static: false, private: false, access: { has: function (obj) { return "summary" in obj; }, get: function (obj) { return obj.summary; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        DashboardController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return DashboardController = _classThis;
}();
exports.DashboardController = DashboardController;
var SettingsController = function () {
    var _classDecorators = [(0, common_1.Controller)('settings'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _get_decorators;
    var _update_decorators;
    var SettingsController = _classThis = /** @class */ (function () {
        function SettingsController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        SettingsController_1.prototype.get = function () {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query('SELECT key,value,updated_at FROM system_settings ORDER BY key')];
                        case 1:
                            result = _a.sent();
                            return [2 /*return*/, result.rows.reduce(function (settings, row) {
                                    settings[row.key] = row.value;
                                    return settings;
                                }, {})];
                    }
                });
            });
        };
        SettingsController_1.prototype.update = function (request, body) {
            return __awaiter(this, void 0, void 0, function () {
                var client, error_1;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.connect()];
                        case 1:
                            client = _b.sent();
                            _b.label = 2;
                        case 2:
                            _b.trys.push([2, 10, 12, 13]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _b.sent();
                            if (!body.general) return [3 /*break*/, 5];
                            return [4 /*yield*/, client.query("INSERT INTO system_settings(key,value,updated_at)\n          VALUES ('general',$1,CURRENT_TIMESTAMP)\n          ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=CURRENT_TIMESTAMP", [JSON.stringify(body.general)])];
                        case 4:
                            _b.sent();
                            _b.label = 5;
                        case 5:
                            if (!body.academic) return [3 /*break*/, 7];
                            if (body.academic.passingGrade !== undefined && (body.academic.passingGrade < 0 || body.academic.passingGrade > 100)) {
                                throw new common_1.BadRequestException('Passing grade must be between 0 and 100.');
                            }
                            if (body.academic.defaultMaxEnrollment !== undefined && (!Number.isInteger(body.academic.defaultMaxEnrollment) || body.academic.defaultMaxEnrollment <= 0)) {
                                throw new common_1.BadRequestException('Maximum enrollment must be a positive whole number.');
                            }
                            return [4 /*yield*/, client.query("INSERT INTO system_settings(key,value,updated_at)\n          VALUES ('academic',$1,CURRENT_TIMESTAMP)\n          ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=CURRENT_TIMESTAMP", [JSON.stringify(body.academic)])];
                        case 6:
                            _b.sent();
                            _b.label = 7;
                        case 7: return [4 /*yield*/, client.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n        VALUES ($1,'SYSTEM_SETTINGS_UPDATED','settings','00000000-0000-0000-0000-000000000000',$2)", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id, JSON.stringify({ keys: Object.keys(body) })])];
                        case 8:
                            _b.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 9:
                            _b.sent();
                            return [2 /*return*/, this.get()];
                        case 10:
                            error_1 = _b.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 11:
                            _b.sent();
                            throw error_1;
                        case 12:
                            client.release();
                            return [7 /*endfinally*/];
                        case 13: return [2 /*return*/];
                    }
                });
            });
        };
        return SettingsController_1;
    }());
    __setFunctionName(_classThis, "SettingsController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _get_decorators = [(0, common_1.Get)()];
        _update_decorators = [(0, common_1.Patch)()];
        __esDecorate(_classThis, null, _get_decorators, { kind: "method", name: "get", static: false, private: false, access: { has: function (obj) { return "get" in obj; }, get: function (obj) { return obj.get; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: function (obj) { return "update" in obj; }, get: function (obj) { return obj.update; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        SettingsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return SettingsController = _classThis;
}();
exports.SettingsController = SettingsController;
