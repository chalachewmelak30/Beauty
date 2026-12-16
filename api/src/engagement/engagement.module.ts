import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { BlocksController } from './blocks.controller.js';
import { EngagementController } from './engagement.controller.js';
import { EngagementService } from './engagement.service.js';
import { MessagesController } from './messages.controller.js';
import { ReportsController } from './reports.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [
    EngagementController,
    MessagesController,
    BlocksController,
    ReportsController,
  ],
  providers: [EngagementService],
  exports: [EngagementService],
})
export class EngagementModule {}
