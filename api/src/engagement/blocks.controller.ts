import {
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { EngagementService } from './engagement.service.js';

@Controller('blocks')
@UseGuards(JwtAuthGuard)
export class BlocksController {
  constructor(private readonly engagementService: EngagementService) {}

  @Post(':userId')
  block(@Req() request: AuthRequest, @Param('userId', ParseUUIDPipe) userId: string) {
    return this.engagementService.block(request.user!.sub, userId);
  }

  @Delete(':userId')
  unblock(@Req() request: AuthRequest, @Param('userId', ParseUUIDPipe) userId: string) {
    return this.engagementService.unblock(request.user!.sub, userId);
  }
}
