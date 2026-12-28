"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = require("crypto");
const nodemailer_1 = __importDefault(require("nodemailer"));
const database_constants_1 = require("../database/database.constants");
let AuthService = AuthService_1 = class AuthService {
    pool;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(pool) {
        this.pool = pool;
    }
    sessionSecret() {
        if (process.env.SESSION_SECRET)
            return process.env.SESSION_SECRET;
        if (process.env.JWT_SECRET)
            return process.env.JWT_SECRET;
        if (process.env.NODE_ENV === 'production')
            throw new Error('SESSION_SECRET is required in production.');
        return 'unilearn-development-session-secret';
    }
    createSessionCookie(user) {
        const payload = Buffer.from(JSON.stringify({
            sub: user.id,
            roles: user.roles || (user.role ? [user.role] : []),
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
        })).toString('base64url');
        const signature = (0, crypto_1.createHmac)('sha256', this.sessionSecret()).update(payload).digest('base64url');
        const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
        return `unilearn_session=${payload}.${signature}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 8}${secure}`;
    }
    clearSessionCookie() {
        const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
        return `unilearn_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
    }
    readSessionCookie(cookieHeader) {
        if (!cookieHeader)
            return null;
        const match = cookieHeader.split(';').map(value => value.trim()).find(value => value.startsWith('unilearn_session='));
        if (!match)
            return null;
        const value = match.slice('unilearn_session='.length);
        const dot = value.lastIndexOf('.');
        if (dot < 1)
            return null;
        const payload = value.slice(0, dot);
        const signature = value.slice(dot + 1);
        const expected = (0, crypto_1.createHmac)('sha256', this.sessionSecret()).update(payload).digest('base64url');
        const signatureBytes = Buffer.from(signature);
        const expectedBytes = Buffer.from(expected);
        if (signatureBytes.length !== expectedBytes.length || !(0, crypto_1.timingSafeEqual)(signatureBytes, expectedBytes))
            return null;
        try {
            const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
            if (!session.sub || !session.exp || session.exp < Math.floor(Date.now() / 1000))
                return null;
            return session;
        }
        catch {
            return null;
        }
    }
    async signup(fullName, email, role, password, departmentId) {
        let client;
        try {
            client = await this.pool.connect();
            await client.query('BEGIN');
            const passwordHash = await bcryptjs_1.default.hash(password, 12);
            let registrationNumber = null;
            if (role === 'Student') {
                const year = new Date().getFullYear();
                const sequence = await client.query(`SELECT nextval('student_registration_seq')::bigint AS number`);
                registrationNumber = `UL-${year}-${String(Number(sequence.rows[0].number)).padStart(5, '0')}`;
            }
            const userResult = await client.query(`INSERT INTO users (email, password_hash, display_name, status, registration_number)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, email, display_name, status, created_at`, [email.trim().toLowerCase(), passwordHash, fullName.trim(), 'ACTIVE', registrationNumber]);
            const roleResult = await client.query('SELECT id FROM roles WHERE name = $1', [role]);
            if (roleResult.rowCount !== 1) {
                throw new Error(`Role not found: ${role}`);
            }
            await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userResult.rows[0].id, roleResult.rows[0].id]);
            if (role === 'Teacher' && departmentId) {
                await client.query(`INSERT INTO teacher_department_requests (teacher_id, department_id, status)
           VALUES ($1, $2, 'PENDING') ON CONFLICT (teacher_id, department_id) DO UPDATE
           SET status='PENDING', updated_at=CURRENT_TIMESTAMP`, [userResult.rows[0].id, departmentId]);
            }
            await client.query('COMMIT');
            return {
                id: userResult.rows[0].id,
                email: userResult.rows[0].email,
                displayName: userResult.rows[0].display_name,
                registrationNumber,
                role,
                status: 'ACTIVE',
                createdAt: userResult.rows[0].created_at,
            };
        }
        catch (error) {
            await client?.query('ROLLBACK');
            if (error.code === '23505') {
                throw new common_1.ConflictException('An account with this email already exists.');
            }
            throw error;
        }
        finally {
            client?.release();
        }
    }
    async login(email, password) {
        const result = await this.pool.query(`SELECT u.id, u.email, u.password_hash, u.display_name,
              COALESCE(array_agg(r.name ORDER BY r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::varchar[]) AS roles,
              u.status
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       WHERE lower(u.email) = $1
       GROUP BY u.id`, [email.trim().toLowerCase()]);
        const user = result.rows[0];
        if (!user || !(await bcryptjs_1.default.compare(password, user.password_hash))) {
            throw new common_1.UnauthorizedException('Invalid email or password.');
        }
        if (String(user.status).toUpperCase() !== 'ACTIVE') {
            throw new common_1.UnauthorizedException('This account is inactive.');
        }
        return {
            id: user.id,
            email: user.email,
            displayName: user.display_name,
            roles: user.roles,
            status: user.status,
        };
    }
    async requestPasswordReset(email) {
        const normalized = email.trim().toLowerCase();
        const user = await this.pool.query('SELECT id FROM users WHERE lower(email)= $1', [normalized]);
        if (user.rows[0]) {
            const token = (0, crypto_1.randomBytes)(32).toString('base64url');
            const tokenHash = (0, crypto_1.createHash)('sha256').update(token).digest('hex');
            await this.pool.query(`INSERT INTO password_reset_tokens(user_id, token_hash, expires_at)
         VALUES ($1,$2,CURRENT_TIMESTAMP + INTERVAL '1 hour')`, [user.rows[0].id, tokenHash]);
            if (process.env.SMTP_HOST) {
                try {
                    const transporter = nodemailer_1.default.createTransport({
                        host: process.env.SMTP_HOST,
                        port: Number(process.env.SMTP_PORT || 587),
                        secure: process.env.SMTP_SECURE === 'true',
                        auth: process.env.SMTP_USER ? {
                            user: process.env.SMTP_USER,
                            pass: process.env.SMTP_PASS || '',
                        } : undefined,
                    });
                    const baseUrl = (process.env.APP_BASE_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
                    await transporter.sendMail({
                        from: process.env.SMTP_FROM || 'UniLearn <no-reply@unilearn.local>',
                        to: normalized,
                        subject: 'Reset your UniLearn password',
                        text: `Use this reset link within 1 hour: ${baseUrl}/forgot-password?token=${encodeURIComponent(token)}`,
                        html: `<p>Use this reset link within 1 hour:</p><p><a href="${baseUrl}/forgot-password?token=${encodeURIComponent(token)}">Reset my password</a></p>`,
                    });
                }
                catch {
                    this.logger.error('Password reset email delivery failed.');
                }
            }
        }
        return { message: 'If the account exists, password reset instructions are available.' };
    }
    async resetPassword(token, newPassword) {
        if (newPassword.length < 8)
            throw new common_1.BadRequestException('Password must be at least 8 characters.');
        const tokenHash = (0, crypto_1.createHash)('sha256').update(token).digest('hex');
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const reset = await client.query(`SELECT id,user_id FROM password_reset_tokens
         WHERE token_hash=$1 AND used_at IS NULL AND expires_at>CURRENT_TIMESTAMP
         ORDER BY created_at DESC LIMIT 1`, [tokenHash]);
            if (!reset.rows[0])
                throw new common_1.BadRequestException('Reset token is invalid or expired.');
            const passwordHash = await bcryptjs_1.default.hash(newPassword, 12);
            await client.query('UPDATE users SET password_hash=$1,status=COALESCE(status,status),updated_at=CURRENT_TIMESTAMP WHERE id=$2', [passwordHash, reset.rows[0].user_id]);
            await client.query('UPDATE password_reset_tokens SET used_at=CURRENT_TIMESTAMP WHERE user_id=$1 AND used_at IS NULL', [reset.rows[0].user_id]);
            await client.query('COMMIT');
            return { message: 'Password reset successfully.' };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], AuthService);
//# sourceMappingURL=auth.service.js.map