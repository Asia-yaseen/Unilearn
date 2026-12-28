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
exports.ResourcesController = void 0;
var common_1 = require("@nestjs/common");
var fs_1 = require("fs");
var path_1 = require("path");
var auth_decorators_1 = require("../../auth/auth.decorators");
var ResourcesController = function () {
    var _classDecorators = [(0, common_1.Controller)('resources')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _search_decorators;
    var _create_decorators;
    var _find_decorators;
    var _update_decorators;
    var _publish_decorators;
    var _revoke_decorators;
    var _download_decorators;
    var ResourcesController = _classThis = /** @class */ (function () {
        function ResourcesController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        ResourcesController_1.prototype.requireResourceAccess = function (resource, user) {
            return __awaiter(this, void 0, void 0, function () {
                var roles, assigned, enrolled;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            roles = (user === null || user === void 0 ? void 0 : user.roles) || [];
                            if (roles.some(function (role) { return /^(Admin|Administrator)$/i.test(role); }))
                                return [2 /*return*/];
                            if (!resource.course_id) {
                                if (roles.some(function (role) { return /^Teacher$/i.test(role); }) || roles.some(function (role) { return /^Student$/i.test(role); }))
                                    return [2 /*return*/];
                                throw new common_1.ForbiddenException('Resource is not available.');
                            }
                            if (!roles.some(function (role) { return /^Teacher$/i.test(role); })) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [resource.course_id, user === null || user === void 0 ? void 0 : user.id])];
                        case 1:
                            assigned = _a.sent();
                            if (assigned.rows.length)
                                return [2 /*return*/];
                            _a.label = 2;
                        case 2:
                            if (!roles.some(function (role) { return /^Student$/i.test(role); })) return [3 /*break*/, 4];
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [resource.course_id, user === null || user === void 0 ? void 0 : user.id])];
                        case 3:
                            enrolled = _a.sent();
                            if (enrolled.rows.length)
                                return [2 /*return*/];
                            _a.label = 4;
                        case 4: throw new common_1.ForbiddenException('Resource is not available for your account.');
                    }
                });
            });
        };
        ResourcesController_1.prototype.search = function (q, request) {
            var user = request.authUser;
            var roles = (user === null || user === void 0 ? void 0 : user.roles) || [];
            var isAdmin = roles.some(function (role) { return /^(Admin|Administrator)$/i.test(role); });
            var isTeacher = roles.some(function (role) { return /^Teacher$/i.test(role); });
            var isStudent = roles.some(function (role) { return /^Student$/i.test(role); });
            if (isStudent) {
                return this.db.query("SELECT r.*, d.name AS department_name, c.title AS course_name,\n        u.display_name AS uploaded_by\n        FROM resources r\n        JOIN departments d ON d.id=r.department_id\n        LEFT JOIN courses c ON c.id=r.course_id\n        LEFT JOIN users u ON u.id=r.owner_id\n        JOIN enrollments e ON e.course_id=r.course_id AND e.student_id=$3 AND e.status='ACTIVE'\n        WHERE r.published_at IS NOT NULL\n          AND ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)\n        ORDER BY r.created_at DESC", [q.search || '', (q.type || '').toUpperCase(), user === null || user === void 0 ? void 0 : user.id]);
            }
            if (isTeacher) {
                return this.db.query("SELECT r.*, d.name AS department_name, c.title AS course_name,\n        u.display_name AS uploaded_by\n        FROM resources r\n        JOIN departments d ON d.id=r.department_id\n        LEFT JOIN courses c ON c.id=r.course_id\n        LEFT JOIN users u ON u.id=r.owner_id\n        JOIN course_teachers ct ON ct.course_id=r.course_id AND ct.user_id=$3\n        WHERE r.published_at IS NOT NULL\n          AND ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)\n        ORDER BY r.created_at DESC", [q.search || '', (q.type || '').toUpperCase(), user === null || user === void 0 ? void 0 : user.id]);
            }
            if (!isAdmin)
                return Promise.resolve([]);
            return this.db.query("SELECT r.*, d.name AS department_name, c.title AS course_name,\n      u.display_name AS uploaded_by\n      FROM resources r\n      JOIN departments d ON d.id=r.department_id\n      LEFT JOIN courses c ON c.id=r.course_id\n      LEFT JOIN users u ON u.id=r.owner_id\n      WHERE ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)\n      ORDER BY r.created_at DESC", [q.search || '', (q.type || '').toUpperCase()]).then(function (r) { return r.rows; });
        };
        ResourcesController_1.prototype.create = function (b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!b.ownerId || !b.departmentId || !((_a = b.title) === null || _a === void 0 ? void 0 : _a.trim()) || !((_b = b.resourceType) === null || _b === void 0 ? void 0 : _b.trim()) || !((_c = b.storageKey) === null || _c === void 0 ? void 0 : _c.trim()))
                                throw new common_1.BadRequestException('Resource metadata is required.');
                            return [4 /*yield*/, this.db.query("INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification)\n      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *", [b.ownerId, b.departmentId, b.courseId || null, b.title.trim(), b.resourceType.toUpperCase(), b.storageKey, b.classification || 'COURSE'])];
                        case 1:
                            r = _d.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        ResourcesController_1.prototype.find = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var resource;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query('SELECT * FROM resources WHERE id=$1', [id])];
                        case 1:
                            resource = _a.sent();
                            if (!resource.rows[0])
                                throw new common_1.ForbiddenException('Resource is not available.');
                            return [4 /*yield*/, this.requireResourceAccess(resource.rows[0], request.authUser)];
                        case 2:
                            _a.sent();
                            return [2 /*return*/, resource.rows[0]];
                    }
                });
            });
        };
        ResourcesController_1.prototype.update = function (id, b) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query('UPDATE resources SET title=COALESCE($1,title), classification=COALESCE($2,classification), updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *', [b.title, b.classification, id])];
                        case 1:
                            r = _a.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        ResourcesController_1.prototype.publish = function (id) { return this.db.query('UPDATE resources SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(function (r) { return r.rows[0]; }); };
        ResourcesController_1.prototype.revoke = function (id) { return this.db.query('UPDATE resources SET published_at=NULL WHERE id=$1 RETURNING *', [id]).then(function (r) { return r.rows[0]; }); };
        ResourcesController_1.prototype.download = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var result, storageKey, filePath;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("SELECT id,title,storage_key,resource_type,course_id,mime_type,original_name\n      FROM resources WHERE id=$1", [id])];
                        case 1:
                            result = _a.sent();
                            if (!result.rows[0])
                                throw new common_1.ForbiddenException('Resource is not available.');
                            return [4 /*yield*/, this.requireResourceAccess(result.rows[0], request.authUser)];
                        case 2:
                            _a.sent();
                            storageKey = String(result.rows[0].storage_key || '');
                            if (storageKey.startsWith('uploads/')) {
                                filePath = (0, path_1.resolve)(process.cwd(), storageKey);
                                if ((0, fs_1.existsSync)(filePath)) {
                                    return [2 /*return*/, new common_1.StreamableFile((0, fs_1.createReadStream)(filePath), {
                                            type: result.rows[0].mime_type || 'application/octet-stream',
                                            disposition: "attachment; filename=\"".concat((0, path_1.basename)(result.rows[0].original_name || result.rows[0].title), "\""),
                                        })];
                                }
                            }
                            throw new common_1.ForbiddenException('The uploaded file is not available.');
                    }
                });
            });
        };
        return ResourcesController_1;
    }());
    __setFunctionName(_classThis, "ResourcesController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _search_decorators = [(0, common_1.Get)()];
        _create_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _find_decorators = [(0, common_1.Get)(':id')];
        _update_decorators = [(0, common_1.Patch)(':id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _publish_decorators = [(0, common_1.Post)(':id/publish'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _revoke_decorators = [(0, common_1.Post)(':id/revoke'), (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher')];
        _download_decorators = [(0, common_1.Get)(':id/download')];
        __esDecorate(_classThis, null, _search_decorators, { kind: "method", name: "search", static: false, private: false, access: { has: function (obj) { return "search" in obj; }, get: function (obj) { return obj.search; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _find_decorators, { kind: "method", name: "find", static: false, private: false, access: { has: function (obj) { return "find" in obj; }, get: function (obj) { return obj.find; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: function (obj) { return "update" in obj; }, get: function (obj) { return obj.update; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _publish_decorators, { kind: "method", name: "publish", static: false, private: false, access: { has: function (obj) { return "publish" in obj; }, get: function (obj) { return obj.publish; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _revoke_decorators, { kind: "method", name: "revoke", static: false, private: false, access: { has: function (obj) { return "revoke" in obj; }, get: function (obj) { return obj.revoke; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _download_decorators, { kind: "method", name: "download", static: false, private: false, access: { has: function (obj) { return "download" in obj; }, get: function (obj) { return obj.download; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ResourcesController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ResourcesController = _classThis;
}();
exports.ResourcesController = ResourcesController;
