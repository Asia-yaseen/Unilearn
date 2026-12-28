import { Module } from '@nestjs/common'
import { AnnouncementsController, AnnouncementsAdminController, MessagingController, AuditController } from './messaging.controller'

@Module({ controllers: [MessagingController, AnnouncementsController, AnnouncementsAdminController, AuditController] })
export class MessagingModule {}
