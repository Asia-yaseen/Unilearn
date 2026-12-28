import { Module } from '@nestjs/common'
import { AuthModule } from './auth/auth.module'
import { DatabaseModule } from './database/database.module'
import { HealthController } from './health/health.controller'
import { UsersController } from './users/users.controller'
import { AcademicsModule } from './modules/academics/academics.module'
import { ResourcesModule } from './modules/resources/resources.module'
import { AssessmentsModule } from './modules/assessments/assessments.module'
import { RecordsModule } from './modules/records/records.module'
import { MessagingModule } from './modules/messaging/messaging.module'
import { DashboardController, SettingsController } from './modules/dashboard/dashboard.controller'
import { TeacherController } from './modules/teacher/teacher.controller'

@Module({
  imports: [DatabaseModule, AuthModule, AcademicsModule, ResourcesModule, AssessmentsModule, RecordsModule, MessagingModule],
  controllers: [HealthController, UsersController, DashboardController, SettingsController, TeacherController],
})
export class AppModule {}
