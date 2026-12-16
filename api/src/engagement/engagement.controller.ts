import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { EngagementService } from './engagement.service.js';

@Controller()
@UseGuards(JwtAuthGuard)
export class EngagementController {
  constructor(private readonly engagementService: EngagementService) {}

  @Post('likes/:recipientId')
  like(@Req() request: AuthRequest, @Param('recipientId', ParseUUIDPipe) recipientId: string) {
    return this.engagementService.like(request.user!.sub, recipientId);
  }

  @Delete('likes/:recipientId')
  unlike(@Req() request: AuthRequest, @Param('recipientId', ParseUUIDPipe) recipientId: string) {
    return this.engagementService.unlike(request.user!.sub, recipientId);
  }

  @Get('likes/received')
  getReceivedLikes(@Req() request: AuthRequest) {
    return this.engagementService.getReceivedLikes(request.user!.sub);
  }

  @Get('likes/sent')
  getSentLikes(@Req() request: AuthRequest) {
    return this.engagementService.getSentLikes(request.user!.sub);
  }

  @Get('matches')
  getMatches(@Req() request: AuthRequest) {
    return this.engagementService.getMatches(request.user!.sub);
  }

  @Delete('matches/:matchId')
  endMatch(@Req() request: AuthRequest, @Param('matchId', ParseUUIDPipe) matchId: string) {
    return this.engagementService.endMatch(request.user!.sub, matchId);
  }
}
