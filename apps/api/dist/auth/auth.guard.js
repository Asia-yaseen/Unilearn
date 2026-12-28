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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const database_constants_1 = require("../database/database.constants");
const auth_service_1 = require("./auth.service");
const auth_decorators_1 = require("./auth.decorators");
let AuthGuard = class AuthGuard {
    reflector;
    authService;
    pool;
    constructor(reflector, authService, pool) {
        this.reflector = reflector;
        this.authService = authService;
        this.pool = pool;
    }
    async canActivate(context) {
        if (this.reflector.getAllAndOverride(auth_decorators_1.PUBLIC_KEY, [context.getHandler(), context.getClass()])) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const cookieHeader = Array.isArray(request.headers.cookie) ? request.headers.cookie.join(';') : request.headers.cookie;
        const session = this.authService.readSessionCookie(cookieHeader);
        if (!session)
            throw new common_1.UnauthorizedException('Authentication is required.');
        const result = await this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,
              COALESCE(array_agg(r.name ORDER BY r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::varchar[]) AS roles
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id=u.id
       LEFT JOIN roles r ON r.id=ur.role_id
       WHERE u.id=$1
       GROUP BY u.id`, [session.sub]);
        const user = result.rows[0];
        if (!user || String(user.status).toUpperCase() !== 'ACTIVE') {
            throw new common_1.UnauthorizedException('Account is inactive or unavailable.');
        }
        request.authUser = {
            id: user.id,
            email: user.email,
            displayName: user.display_name,
            roles: user.roles,
            status: user.status,
        };
        request.headers['x-user-id'] = user.id;
        return true;
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [core_1.Reflector,
        auth_service_1.AuthService, Function])
], AuthGuard);
//# sourceMappingURL=auth.guard.js.map