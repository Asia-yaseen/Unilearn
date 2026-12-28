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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_decorators_1 = require("./auth.decorators");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    async signup(body, response) {
        const { fullName, email, role, password } = body;
        const validEmail = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
        if (typeof fullName !== 'string' ||
            typeof password !== 'string' ||
            !validEmail ||
            fullName.trim().length < 2 ||
            fullName.trim().length > 200 ||
            password.length < 8 ||
            !['Student', 'Teacher'].includes(role || '')) {
            throw new common_1.BadRequestException('Please provide valid account information.');
        }
        const user = await this.authService.signup(fullName, email, role, password, body.departmentId);
        response.setHeader('Set-Cookie', this.authService.createSessionCookie(user));
        return { user };
    }
    async login(body, response) {
        if (typeof body.email !== 'string' || typeof body.password !== 'string') {
            throw new common_1.BadRequestException('Email and password are required.');
        }
        const user = await this.authService.login(body.email, body.password);
        response.setHeader('Set-Cookie', this.authService.createSessionCookie(user));
        return { user };
    }
    logout(response) {
        response.setHeader('Set-Cookie', this.authService.clearSessionCookie());
        return { message: 'Logged out successfully.' };
    }
    session(request) {
        return { user: request.authUser };
    }
    async requestPasswordReset(body) {
        if (typeof body.email !== 'string')
            throw new common_1.BadRequestException('Email is required.');
        return this.authService.requestPasswordReset(body.email);
    }
    async resetPassword(body) {
        if (typeof body.token !== 'string' || typeof body.password !== 'string') {
            throw new common_1.BadRequestException('Reset token and password are required.');
        }
        return this.authService.resetPassword(body.token, body.password);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('signup'),
    (0, auth_decorators_1.Public)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signup", null);
__decorate([
    (0, common_1.Post)('login'),
    (0, auth_decorators_1.Public)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('session'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "session", null);
__decorate([
    (0, common_1.Post)('password-reset/request'),
    (0, auth_decorators_1.Public)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "requestPasswordReset", null);
__decorate([
    (0, common_1.Post)('password-reset'),
    (0, auth_decorators_1.Public)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map