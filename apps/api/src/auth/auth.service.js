"use strict";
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
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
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
exports.AuthService = void 0;
var common_1 = require("@nestjs/common");
var bcryptjs_1 = require("bcryptjs");
var crypto_1 = require("crypto");
var nodemailer_1 = require("nodemailer");
var AuthService = function () {
    var _classDecorators = [(0, common_1.Injectable)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var AuthService = _classThis = /** @class */ (function () {
        function AuthService_1(pool) {
            this.pool = pool;
            this.logger = new common_1.Logger(AuthService.name);
        }
        AuthService_1.prototype.sessionSecret = function () {
            if (process.env.SESSION_SECRET)
                return process.env.SESSION_SECRET;
            if (process.env.JWT_SECRET)
                return process.env.JWT_SECRET;
            if (process.env.NODE_ENV === 'production')
                throw new Error('SESSION_SECRET is required in production.');
            return 'unilearn-development-session-secret';
        };
        AuthService_1.prototype.createSessionCookie = function (user) {
            var payload = Buffer.from(JSON.stringify({
                sub: user.id,
                roles: user.roles || (user.role ? [user.role] : []),
                exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
            })).toString('base64url');
            var signature = (0, crypto_1.createHmac)('sha256', this.sessionSecret()).update(payload).digest('base64url');
            var secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
            return "unilearn_session=".concat(payload, ".").concat(signature, "; HttpOnly; SameSite=Lax; Path=/; Max-Age=").concat(60 * 60 * 8).concat(secure);
        };
        AuthService_1.prototype.clearSessionCookie = function () {
            var secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
            return "unilearn_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0".concat(secure);
        };
        AuthService_1.prototype.readSessionCookie = function (cookieHeader) {
            if (!cookieHeader)
                return null;
            var match = cookieHeader.split(';').map(function (value) { return value.trim(); }).find(function (value) { return value.startsWith('unilearn_session='); });
            if (!match)
                return null;
            var value = match.slice('unilearn_session='.length);
            var dot = value.lastIndexOf('.');
            if (dot < 1)
                return null;
            var payload = value.slice(0, dot);
            var signature = value.slice(dot + 1);
            var expected = (0, crypto_1.createHmac)('sha256', this.sessionSecret()).update(payload).digest('base64url');
            var signatureBytes = Buffer.from(signature);
            var expectedBytes = Buffer.from(expected);
            if (signatureBytes.length !== expectedBytes.length || !(0, crypto_1.timingSafeEqual)(signatureBytes, expectedBytes))
                return null;
            try {
                var session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
                if (!session.sub || !session.exp || session.exp < Math.floor(Date.now() / 1000))
                    return null;
                return session;
            }
            catch (_a) {
                return null;
            }
        };
        AuthService_1.prototype.signup = function (fullName, email, role, password, departmentId) {
            return __awaiter(this, void 0, void 0, function () {
                var client, passwordHash, registrationNumber, year, sequence, userResult, roleResult, error_1;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 12, 14, 15]);
                            return [4 /*yield*/, this.pool.connect()];
                        case 1:
                            client = _a.sent();
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 2:
                            _a.sent();
                            return [4 /*yield*/, bcryptjs_1.default.hash(password, 12)];
                        case 3:
                            passwordHash = _a.sent();
                            registrationNumber = null;
                            if (!(role === 'Student')) return [3 /*break*/, 5];
                            year = new Date().getFullYear();
                            return [4 /*yield*/, client.query("SELECT nextval('student_registration_seq')::bigint AS number")];
                        case 4:
                            sequence = _a.sent();
                            registrationNumber = "UL-".concat(year, "-").concat(String(Number(sequence.rows[0].number)).padStart(5, '0'));
                            _a.label = 5;
                        case 5: return [4 /*yield*/, client.query("INSERT INTO users (email, password_hash, display_name, status, registration_number)\n         VALUES ($1, $2, $3, $4, $5)\n         RETURNING id, email, display_name, status, created_at", [email.trim().toLowerCase(), passwordHash, fullName.trim(), 'ACTIVE', registrationNumber])];
                        case 6:
                            userResult = _a.sent();
                            return [4 /*yield*/, client.query('SELECT id FROM roles WHERE name = $1', [role])];
                        case 7:
                            roleResult = _a.sent();
                            if (roleResult.rowCount !== 1) {
                                throw new Error("Role not found: ".concat(role));
                            }
                            return [4 /*yield*/, client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userResult.rows[0].id, roleResult.rows[0].id])];
                        case 8:
                            _a.sent();
                            if (!(role === 'Teacher' && departmentId)) return [3 /*break*/, 10];
                            return [4 /*yield*/, client.query("INSERT INTO teacher_department_requests (teacher_id, department_id, status)\n           VALUES ($1, $2, 'PENDING') ON CONFLICT (teacher_id, department_id) DO UPDATE\n           SET status='PENDING', updated_at=CURRENT_TIMESTAMP", [userResult.rows[0].id, departmentId])];
                        case 9:
                            _a.sent();
                            _a.label = 10;
                        case 10: return [4 /*yield*/, client.query('COMMIT')];
                        case 11:
                            _a.sent();
                            return [2 /*return*/, {
                                    id: userResult.rows[0].id,
                                    email: userResult.rows[0].email,
                                    displayName: userResult.rows[0].display_name,
                                    registrationNumber: registrationNumber,
                                    role: role,
                                    status: 'ACTIVE',
                                    createdAt: userResult.rows[0].created_at,
                                }];
                        case 12:
                            error_1 = _a.sent();
                            return [4 /*yield*/, (client === null || client === void 0 ? void 0 : client.query('ROLLBACK'))];
                        case 13:
                            _a.sent();
                            if (error_1.code === '23505') {
                                throw new common_1.ConflictException('An account with this email already exists.');
                            }
                            throw error_1;
                        case 14:
                            client === null || client === void 0 ? void 0 : client.release();
                            return [7 /*endfinally*/];
                        case 15: return [2 /*return*/];
                    }
                });
            });
        };
        AuthService_1.prototype.login = function (email, password) {
            return __awaiter(this, void 0, void 0, function () {
                var result, user, _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, this.pool.query("SELECT u.id, u.email, u.password_hash, u.display_name,\n              COALESCE(array_agg(r.name ORDER BY r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::varchar[]) AS roles,\n              u.status\n       FROM users u\n       LEFT JOIN user_roles ur ON ur.user_id = u.id\n       LEFT JOIN roles r ON r.id = ur.role_id\n       WHERE lower(u.email) = $1\n       GROUP BY u.id", [email.trim().toLowerCase()])];
                        case 1:
                            result = _b.sent();
                            user = result.rows[0];
                            _a = !user;
                            if (_a) return [3 /*break*/, 3];
                            return [4 /*yield*/, bcryptjs_1.default.compare(password, user.password_hash)];
                        case 2:
                            _a = !(_b.sent());
                            _b.label = 3;
                        case 3:
                            if (_a) {
                                throw new common_1.UnauthorizedException('Invalid email or password.');
                            }
                            if (String(user.status).toUpperCase() !== 'ACTIVE') {
                                throw new common_1.UnauthorizedException('This account is inactive.');
                            }
                            return [2 /*return*/, {
                                    id: user.id,
                                    email: user.email,
                                    displayName: user.display_name,
                                    roles: user.roles,
                                    status: user.status,
                                }];
                    }
                });
            });
        };
        AuthService_1.prototype.requestPasswordReset = function (email) {
            return __awaiter(this, void 0, void 0, function () {
                var normalized, user, token, tokenHash, transporter, baseUrl, _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            normalized = email.trim().toLowerCase();
                            return [4 /*yield*/, this.pool.query('SELECT id FROM users WHERE lower(email)= $1', [normalized])];
                        case 1:
                            user = _b.sent();
                            if (!user.rows[0]) return [3 /*break*/, 6];
                            token = (0, crypto_1.randomBytes)(32).toString('base64url');
                            tokenHash = (0, crypto_1.createHash)('sha256').update(token).digest('hex');
                            return [4 /*yield*/, this.pool.query("INSERT INTO password_reset_tokens(user_id, token_hash, expires_at)\n         VALUES ($1,$2,CURRENT_TIMESTAMP + INTERVAL '1 hour')", [user.rows[0].id, tokenHash])];
                        case 2:
                            _b.sent();
                            if (!process.env.SMTP_HOST) return [3 /*break*/, 6];
                            _b.label = 3;
                        case 3:
                            _b.trys.push([3, 5, , 6]);
                            transporter = nodemailer_1.default.createTransport({
                                host: process.env.SMTP_HOST,
                                port: Number(process.env.SMTP_PORT || 587),
                                secure: process.env.SMTP_SECURE === 'true',
                                auth: process.env.SMTP_USER ? {
                                    user: process.env.SMTP_USER,
                                    pass: process.env.SMTP_PASS || '',
                                } : undefined,
                            });
                            baseUrl = (process.env.APP_BASE_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
                            return [4 /*yield*/, transporter.sendMail({
                                    from: process.env.SMTP_FROM || 'UniLearn <no-reply@unilearn.local>',
                                    to: normalized,
                                    subject: 'Reset your UniLearn password',
                                    text: "Use this reset link within 1 hour: ".concat(baseUrl, "/forgot-password?token=").concat(encodeURIComponent(token)),
                                    html: "<p>Use this reset link within 1 hour:</p><p><a href=\"".concat(baseUrl, "/forgot-password?token=").concat(encodeURIComponent(token), "\">Reset my password</a></p>"),
                                })];
                        case 4:
                            _b.sent();
                            return [3 /*break*/, 6];
                        case 5:
                            _a = _b.sent();
                            this.logger.error('Password reset email delivery failed.');
                            return [3 /*break*/, 6];
                        case 6: return [2 /*return*/, { message: 'If the account exists, password reset instructions are available.' }];
                    }
                });
            });
        };
        AuthService_1.prototype.resetPassword = function (token, newPassword) {
            return __awaiter(this, void 0, void 0, function () {
                var tokenHash, client, reset, passwordHash, error_2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (newPassword.length < 8)
                                throw new common_1.BadRequestException('Password must be at least 8 characters.');
                            tokenHash = (0, crypto_1.createHash)('sha256').update(token).digest('hex');
                            return [4 /*yield*/, this.pool.connect()];
                        case 1:
                            client = _a.sent();
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 9, 11, 12]);
                            return [4 /*yield*/, client.query('BEGIN')];
                        case 3:
                            _a.sent();
                            return [4 /*yield*/, client.query("SELECT id,user_id FROM password_reset_tokens\n         WHERE token_hash=$1 AND used_at IS NULL AND expires_at>CURRENT_TIMESTAMP\n         ORDER BY created_at DESC LIMIT 1", [tokenHash])];
                        case 4:
                            reset = _a.sent();
                            if (!reset.rows[0])
                                throw new common_1.BadRequestException('Reset token is invalid or expired.');
                            return [4 /*yield*/, bcryptjs_1.default.hash(newPassword, 12)];
                        case 5:
                            passwordHash = _a.sent();
                            return [4 /*yield*/, client.query('UPDATE users SET password_hash=$1,status=COALESCE(status,status),updated_at=CURRENT_TIMESTAMP WHERE id=$2', [passwordHash, reset.rows[0].user_id])];
                        case 6:
                            _a.sent();
                            return [4 /*yield*/, client.query('UPDATE password_reset_tokens SET used_at=CURRENT_TIMESTAMP WHERE user_id=$1 AND used_at IS NULL', [reset.rows[0].user_id])];
                        case 7:
                            _a.sent();
                            return [4 /*yield*/, client.query('COMMIT')];
                        case 8:
                            _a.sent();
                            return [2 /*return*/, { message: 'Password reset successfully.' }];
                        case 9:
                            error_2 = _a.sent();
                            return [4 /*yield*/, client.query('ROLLBACK')];
                        case 10:
                            _a.sent();
                            throw error_2;
                        case 11:
                            client.release();
                            return [7 /*endfinally*/];
                        case 12: return [2 /*return*/];
                    }
                });
            });
        };
        return AuthService_1;
    }());
    __setFunctionName(_classThis, "AuthService");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AuthService = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AuthService = _classThis;
}();
exports.AuthService = AuthService;
