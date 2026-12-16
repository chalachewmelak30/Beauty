import {
  Body,
  Controller,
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
import { SendMessageDto } from './engagement.dto.js';

@Controller('matches/:matchId/messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly engagementService: EngagementService) {}

  @Get()
  list(@Req() request: AuthRequest, @Param('matchId', ParseUUIDPipe) matchId: string) {
    return this.engagementService.listMessages(request.user!.sub, matchId);
  }

  @Post()
  send(
    @Req() request: AuthRequest,
    @Param('matchId', ParseUUIDPipe) matchId: string,
    @Body() input: SendMessageDto,
  ) {
    return this.engagementService.sendMessage(request.user!.sub, matchId, input);
  }
}
