import { Module } from '@nestjs/common'
import { DepartmentsController, SemestersController, CoursesController } from './academics.controller'

@Module({ controllers: [DepartmentsController, SemestersController, CoursesController] })
export class AcademicsModule {}
