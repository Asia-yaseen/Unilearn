"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const auth_module_1 = require("./auth/auth.module");
const database_module_1 = require("./database/database.module");
const health_controller_1 = require("./health/health.controller");
const users_controller_1 = require("./users/users.controller");
const academics_module_1 = require("./modules/academics/academics.module");
const resources_module_1 = require("./modules/resources/resources.module");
const assessments_module_1 = require("./modules/assessments/assessments.module");
const records_module_1 = require("./modules/records/records.module");
const messaging_module_1 = require("./modules/messaging/messaging.module");
const dashboard_controller_1 = require("./modules/dashboard/dashboard.controller");
const teacher_controller_1 = require("./modules/teacher/teacher.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [database_module_1.DatabaseModule, auth_module_1.AuthModule, academics_module_1.AcademicsModule, resources_module_1.ResourcesModule, assessments_module_1.AssessmentsModule, records_module_1.RecordsModule, messaging_module_1.MessagingModule],
        controllers: [health_controller_1.HealthController, users_controller_1.UsersController, dashboard_controller_1.DashboardController, dashboard_controller_1.SettingsController, teacher_controller_1.TeacherController],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map