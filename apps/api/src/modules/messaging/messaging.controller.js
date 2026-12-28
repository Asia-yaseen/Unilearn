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
exports.AuditController = exports.AnnouncementsAdminController = exports.AnnouncementsController = exports.MessagingController = void 0;
var common_1 = require("@nestjs/common");
var auth_decorators_1 = require("../../auth/auth.decorators");
var MessagingController = function () {
    var _classDecorators = [(0, common_1.Controller)('conversations')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _studentPrivateChat_decorators;
    var _list_decorators;
    var _create_decorators;
    var _messages_decorators;
    var _send_decorators;
    var MessagingController = _classThis = /** @class */ (function () {
        function MessagingController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        MessagingController_1.prototype.studentPrivateChat = function (courseId, request) {
            return __awaiter(this, void 0, void 0, function () {
                var enrolled, teacher, teacherId, existing, client, conversation, error_1;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0: return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [courseId, (_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1:
                            enrolled = _d.sent();
                            if (!enrolled.rows.length)
                                throw new common_1.ForbiddenException('You are not enrolled in this course.');
                            return [4 /*yield*/, this.db.query("SELECT user_id FROM course_teachers WHERE course_id=$1 LIMIT 1", [courseId])];
                        case 2:
                            teacher = _d.sent();
                            if (!teacher.rows[0])
                                throw new common_1.BadRequestException('No teacher is assigned to this course.');
                            teacherId = teacher.rows[0].user_id;
                            return [4 /*yield*/, this.db.query("\n      SELECT c.id FROM conversations c\n      JOIN conversation_participants p1 ON p1.conversation_id=c.id AND p1.user_id=$2 AND p1.left_at IS NULL\n      JOIN conversation_participants p2 ON p2.conversation_id=c.id AND p2.user_id=$3 AND p2.left_at IS NULL\n      WHERE c.course_id=$1 AND c.kind='DIRECT' LIMIT 1", [courseId, (_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id, teacherId])];
                        case 3:
                            existing = _d.sent();
                            if (existing.rows[0])
                                return [2 /*return*/, existing.rows[0]];
                            return [4 /*yield*/, this.db.connect()];
                        case 4:
                            client = _d.sent();
                            _d.label = 5;
                        case 5:
                            _d.trys.push([5, 10, 12, 13]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 6:
                            _d.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversations(course_id,kind) VALUES ($1,'DIRECT') RETURNING *", [courseId])];
                        case 7:
                            conversation = _d.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2),($1,$3) ON CONFLICT DO NOTHING", [conversation.rows[0].id, (_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id, teacherId])];
                        case 8:
                            _d.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 9:
                            _d.sent();
                            return [2 /*return*/, conversation.rows[0]];
                        case 10:
                            error_1 = _d.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 11:
                            _d.sent();
                            throw error_1;
                        case 12:
                            client.release();
                            return [7 /*endfinally*/];
                        case 13: return [2 /*return*/];
                    }
                });
            });
        };
        MessagingController_1.prototype.list = function (request) {
            var _a;
            return this.db.query("SELECT c.* FROM conversations c\n      JOIN conversation_participants cp ON cp.conversation_id=c.id\n      WHERE cp.user_id=$1 AND cp.left_at IS NULL\n      ORDER BY c.updated_at DESC", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id]).then(function (r) { return r.rows; });
        };
        MessagingController_1.prototype.create = function (request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var kind, roles, enrolled, assigned, client, conversation, _i, _a, userId, authorized, error_2;
                var _b, _c, _d, _e;
                return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0:
                            kind = b.kind || 'COURSE_GROUP';
                            if (!['DIRECT', 'COURSE_GROUP', 'ANNOUNCEMENT'].includes(kind))
                                throw new common_1.BadRequestException('Invalid conversation type.');
                            if (!b.courseId) return [3 /*break*/, 4];
                            roles = ((_b = request.authUser) === null || _b === void 0 ? void 0 : _b.roles) || [];
                            if (!roles.some(function (role) { return /^Student$/i.test(role); })) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [b.courseId, (_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id])];
                        case 1:
                            enrolled = _f.sent();
                            if (!enrolled.rows.length)
                                throw new common_1.ForbiddenException('You are not enrolled in this course.');
                            return [3 /*break*/, 4];
                        case 2:
                            if (!roles.some(function (role) { return /^Teacher$/i.test(role); })) return [3 /*break*/, 4];
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2", [b.courseId, (_d = request.authUser) === null || _d === void 0 ? void 0 : _d.id])];
                        case 3:
                            assigned = _f.sent();
                            if (!assigned.rows.length)
                                throw new common_1.ForbiddenException('You are not assigned to this course.');
                            _f.label = 4;
                        case 4: return [4 /*yield*/, this.db.connect()];
                        case 5:
                            client = _f.sent();
                            _f.label = 6;
                        case 6:
                            _f.trys.push([6, 17, 19, 20]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 7:
                            _f.sent();
                            return [4 /*yield*/, client.query('INSERT INTO conversations(course_id,kind) VALUES ($1,$2) RETURNING *', [b.courseId || null, kind])];
                        case 8:
                            conversation = _f.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [conversation.rows[0].id, (_e = request.authUser) === null || _e === void 0 ? void 0 : _e.id])];
                        case 9:
                            _f.sent();
                            _i = 0, _a = b.participantIds || [];
                            _f.label = 10;
                        case 10:
                            if (!(_i < _a.length)) return [3 /*break*/, 15];
                            userId = _a[_i];
                            if (!b.courseId) return [3 /*break*/, 12];
                            return [4 /*yield*/, client.query("\n            SELECT 1 FROM (\n              SELECT student_id AS user_id FROM enrollments WHERE course_id=$1 AND status='ACTIVE'\n              UNION\n              SELECT user_id FROM course_teachers WHERE course_id=$1\n            ) participants WHERE user_id=$2", [b.courseId, userId])];
                        case 11:
                            authorized = _f.sent();
                            if (!authorized.rows.length)
                                throw new common_1.ForbiddenException('Participant is not authorized for this course.');
                            _f.label = 12;
                        case 12: return [4 /*yield*/, client.query('INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [conversation.rows[0].id, userId])];
                        case 13:
                            _f.sent();
                            _f.label = 14;
                        case 14:
                            _i++;
                            return [3 /*break*/, 10];
                        case 15: return [4 /*yield*/, client.query('COMMIT')];
                        case 16:
                            _f.sent();
                            return [2 /*return*/, conversation.rows[0]];
                        case 17:
                            error_2 = _f.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 18:
                            _f.sent();
                            throw error_2;
                        case 19:
                            client.release();
                            return [7 /*endfinally*/];
                        case 20: return [2 /*return*/];
                    }
                });
            });
        };
        MessagingController_1.prototype.messages = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var member;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("SELECT 1 FROM conversation_participants\n      WHERE conversation_id=$1 AND user_id=$2 AND left_at IS NULL", [id, (_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id])];
                        case 1:
                            member = _b.sent();
                            if (!member.rows.length)
                                throw new common_1.ForbiddenException('You are not a participant in this conversation.');
                            return [2 /*return*/, this.db.query("SELECT m.*,u.display_name AS sender_name FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.conversation_id=$1 ORDER BY m.sent_at", [id]).then(function (r) { return r.rows; })];
                    }
                });
            });
        };
        MessagingController_1.prototype.send = function (id, request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var member, r;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!((_a = b.body) === null || _a === void 0 ? void 0 : _a.trim()))
                                throw new common_1.BadRequestException('Message body is required.');
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM conversation_participants WHERE conversation_id=$1 AND user_id=$2 AND left_at IS NULL", [id, (_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id])];
                        case 1:
                            member = _d.sent();
                            if (!member.rows.length)
                                throw new common_1.BadRequestException('Sender is not an active conversation participant.');
                            return [4 /*yield*/, this.db.query("INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3) RETURNING *", [id, (_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id, b.body.trim()])];
                        case 2:
                            r = _d.sent();
                            return [4 /*yield*/, this.db.query('UPDATE conversations SET updated_at=CURRENT_TIMESTAMP WHERE id=$1', [id])];
                        case 3:
                            _d.sent();
                            return [2 /*return*/, r.rows[0]];
                    }
                });
            });
        };
        return MessagingController_1;
    }());
    __setFunctionName(_classThis, "MessagingController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _studentPrivateChat_decorators = [(0, common_1.Post)('student/courses/:courseId/private-chat'), (0, auth_decorators_1.Roles)('Student')];
        _list_decorators = [(0, common_1.Get)()];
        _create_decorators = [(0, common_1.Post)()];
        _messages_decorators = [(0, common_1.Get)(':conversationId/messages')];
        _send_decorators = [(0, common_1.Post)(':conversationId/messages')];
        __esDecorate(_classThis, null, _studentPrivateChat_decorators, { kind: "method", name: "studentPrivateChat", static: false, private: false, access: { has: function (obj) { return "studentPrivateChat" in obj; }, get: function (obj) { return obj.studentPrivateChat; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: function (obj) { return "list" in obj; }, get: function (obj) { return obj.list; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _messages_decorators, { kind: "method", name: "messages", static: false, private: false, access: { has: function (obj) { return "messages" in obj; }, get: function (obj) { return obj.messages; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _send_decorators, { kind: "method", name: "send", static: false, private: false, access: { has: function (obj) { return "send" in obj; }, get: function (obj) { return obj.send; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MessagingController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MessagingController = _classThis;
}();
exports.MessagingController = MessagingController;
var AnnouncementsController = function () {
    var _classDecorators = [(0, common_1.Controller)('courses/:courseId/announcements')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _announcements_decorators;
    var _create_decorators;
    var AnnouncementsController = _classThis = /** @class */ (function () {
        function AnnouncementsController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        AnnouncementsController_1.prototype.announcements = function (courseId, request) {
            return __awaiter(this, void 0, void 0, function () {
                var roles, enrolled;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            roles = ((_a = request.authUser) === null || _a === void 0 ? void 0 : _a.roles) || [];
                            if (!roles.some(function (role) { return /^Student$/i.test(role); })) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.db.query("SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'", [courseId, (_b = request.authUser) === null || _b === void 0 ? void 0 : _b.id])];
                        case 1:
                            enrolled = _c.sent();
                            if (!enrolled.rows.length)
                                throw new common_1.ForbiddenException('You are not enrolled in this course.');
                            _c.label = 2;
                        case 2: return [2 /*return*/, this.db.query("SELECT c.*, m.body AS latest_message FROM conversations c\n      LEFT JOIN LATERAL (SELECT body FROM messages WHERE conversation_id=c.id ORDER BY sent_at DESC LIMIT 1) m ON true\n      WHERE c.course_id=$1 AND c.kind='ANNOUNCEMENT' ORDER BY c.updated_at DESC", [courseId]).then(function (r) { return r.rows; })];
                    }
                });
            });
        };
        AnnouncementsController_1.prototype.create = function (courseId, request, b) {
            return __awaiter(this, void 0, void 0, function () {
                var roles, assigned, client, conversation, _i, _a, userId, message, error_3;
                var _b, _c, _d, _e, _f;
                return __generator(this, function (_g) {
                    switch (_g.label) {
                        case 0:
                            if (!((_b = b.body) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Announcement text is required.');
                            roles = ((_c = request.authUser) === null || _c === void 0 ? void 0 : _c.roles) || [];
                            if (!roles.some(function (role) { return /^Teacher$/i.test(role); })) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [courseId, (_d = request.authUser) === null || _d === void 0 ? void 0 : _d.id])];
                        case 1:
                            assigned = _g.sent();
                            if (!assigned.rows.length)
                                throw new common_1.ForbiddenException('You are not assigned to this course.');
                            _g.label = 2;
                        case 2: return [4 /*yield*/, this.db.connect()];
                        case 3:
                            client = _g.sent();
                            _g.label = 4;
                        case 4:
                            _g.trys.push([4, 13, 15, 16]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 5:
                            _g.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversations(course_id,kind) VALUES ($1,'ANNOUNCEMENT') RETURNING *", [courseId])];
                        case 6:
                            conversation = _g.sent();
                            _i = 0, _a = __spreadArray([(_e = request.authUser) === null || _e === void 0 ? void 0 : _e.id], (b.participantIds || []), true);
                            _g.label = 7;
                        case 7:
                            if (!(_i < _a.length)) return [3 /*break*/, 10];
                            userId = _a[_i];
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [conversation.rows[0].id, userId])];
                        case 8:
                            _g.sent();
                            _g.label = 9;
                        case 9:
                            _i++;
                            return [3 /*break*/, 7];
                        case 10: return [4 /*yield*/, client.query("INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3) RETURNING *", [conversation.rows[0].id, (_f = request.authUser) === null || _f === void 0 ? void 0 : _f.id, b.body.trim()])];
                        case 11:
                            message = _g.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 12:
                            _g.sent();
                            return [2 /*return*/, { conversation: conversation.rows[0], message: message.rows[0] }];
                        case 13:
                            error_3 = _g.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 14:
                            _g.sent();
                            throw error_3;
                        case 15:
                            client.release();
                            return [7 /*endfinally*/];
                        case 16: return [2 /*return*/];
                    }
                });
            });
        };
        return AnnouncementsController_1;
    }());
    __setFunctionName(_classThis, "AnnouncementsController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _announcements_decorators = [(0, common_1.Get)()];
        _create_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator')];
        __esDecorate(_classThis, null, _announcements_decorators, { kind: "method", name: "announcements", static: false, private: false, access: { has: function (obj) { return "announcements" in obj; }, get: function (obj) { return obj.announcements; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AnnouncementsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AnnouncementsController = _classThis;
}();
exports.AnnouncementsController = AnnouncementsController;
var AnnouncementsAdminController = function () {
    var _classDecorators = [(0, common_1.Controller)('announcements')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _list_decorators;
    var _create_decorators;
    var _delete_decorators;
    var AnnouncementsAdminController = _classThis = /** @class */ (function () {
        function AnnouncementsAdminController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        AnnouncementsAdminController_1.prototype.list = function () {
            return __awaiter(this, void 0, void 0, function () {
                var result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.db.query("\n      SELECT c.id,c.created_at,c.updated_at,\n        coalesce((SELECT split_part(m.body,E'\n\n',2) FROM messages m WHERE m.conversation_id=c.id ORDER BY m.sent_at DESC LIMIT 1),'') AS content,\n        coalesce((SELECT split_part(m.body,E'\n\n',1) FROM messages m WHERE m.conversation_id=c.id ORDER BY m.sent_at DESC LIMIT 1),'Announcement') AS title\n      FROM conversations c\n      WHERE c.kind='ANNOUNCEMENT'\n      ORDER BY c.created_at DESC")];
                        case 1:
                            result = _a.sent();
                            return [2 /*return*/, result.rows];
                    }
                });
            });
        };
        AnnouncementsAdminController_1.prototype.create = function (request, body) {
            return __awaiter(this, void 0, void 0, function () {
                var client, conversation, error_4;
                var _a, _b, _c, _d, _e;
                return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0:
                            if (!((_a = body.title) === null || _a === void 0 ? void 0 : _a.trim()) || !((_b = body.content) === null || _b === void 0 ? void 0 : _b.trim()))
                                throw new common_1.BadRequestException('Announcement title and content are required.');
                            return [4 /*yield*/, this.db.connect()];
                        case 1:
                            client = _f.sent();
                            _f.label = 2;
                        case 2:
                            _f.trys.push([2, 9, 11, 12]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _f.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversations(kind) VALUES ('ANNOUNCEMENT') RETURNING *")];
                        case 4:
                            conversation = _f.sent();
                            return [4 /*yield*/, client.query("INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [conversation.rows[0].id, (_c = request.authUser) === null || _c === void 0 ? void 0 : _c.id])];
                        case 5:
                            _f.sent();
                            return [4 /*yield*/, client.query("INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3)", [conversation.rows[0].id, (_d = request.authUser) === null || _d === void 0 ? void 0 : _d.id, "".concat(body.title.trim(), "\n\n").concat(body.content.trim())])];
                        case 6:
                            _f.sent();
                            return [4 /*yield*/, client.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n        VALUES ($1,'ANNOUNCEMENT_PUBLISHED','conversation',$2,$3)", [(_e = request.authUser) === null || _e === void 0 ? void 0 : _e.id, conversation.rows[0].id, { title: body.title.trim() }])];
                        case 7:
                            _f.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 8:
                            _f.sent();
                            return [2 /*return*/, conversation.rows[0]];
                        case 9:
                            error_4 = _f.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 10:
                            _f.sent();
                            throw error_4;
                        case 11:
                            client.release();
                            return [7 /*endfinally*/];
                        case 12: return [2 /*return*/];
                    }
                });
            });
        };
        AnnouncementsAdminController_1.prototype.delete = function (id, request) {
            return __awaiter(this, void 0, void 0, function () {
                var r;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.db.query("DELETE FROM conversations WHERE id=$1 AND kind='ANNOUNCEMENT' RETURNING id", [id])];
                        case 1:
                            r = _b.sent();
                            if (!r.rows[0])
                                throw new common_1.BadRequestException('Announcement not found.');
                            return [4 /*yield*/, this.db.query("INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)\n      VALUES ($1,'ANNOUNCEMENT_DELETED','conversation',$2,'{}')", [(_a = request.authUser) === null || _a === void 0 ? void 0 : _a.id, id])];
                        case 2:
                            _b.sent();
                            return [2 /*return*/, { deleted: true, id: r.rows[0].id }];
                    }
                });
            });
        };
        return AnnouncementsAdminController_1;
    }());
    __setFunctionName(_classThis, "AnnouncementsAdminController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _list_decorators = [(0, common_1.Get)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _create_decorators = [(0, common_1.Post)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        _delete_decorators = [(0, common_1.Delete)(':id'), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        __esDecorate(_classThis, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: function (obj) { return "list" in obj; }, get: function (obj) { return obj.list; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: function (obj) { return "create" in obj; }, get: function (obj) { return obj.create; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: function (obj) { return "delete" in obj; }, get: function (obj) { return obj.delete; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AnnouncementsAdminController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AnnouncementsAdminController = _classThis;
}();
exports.AnnouncementsAdminController = AnnouncementsAdminController;
var AuditController = function () {
    var _classDecorators = [(0, common_1.Controller)('audit-events')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _list_decorators;
    var AuditController = _classThis = /** @class */ (function () {
        function AuditController_1(db) {
            this.db = (__runInitializers(this, _instanceExtraInitializers), db);
        }
        AuditController_1.prototype.list = function () { return this.db.query('SELECT a.*,u.email,u.display_name AS actor_name FROM audit_events a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT 500').then(function (r) { return r.rows; }); };
        return AuditController_1;
    }());
    __setFunctionName(_classThis, "AuditController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _list_decorators = [(0, common_1.Get)(), (0, auth_decorators_1.Roles)('Admin', 'Administrator')];
        __esDecorate(_classThis, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: function (obj) { return "list" in obj; }, get: function (obj) { return obj.list; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AuditController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AuditController = _classThis;
}();
exports.AuditController = AuditController;
