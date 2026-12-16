import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateReportDto } from './engagement.dto.js';
import { EngagementService } from './engagement.service.js';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly engagementService: EngagementService) {}

  @Post()
  create(@Req() request: AuthRequest, @Body() input: CreateReportDto) {
    return this.engagementService.createReport(request.user!.sub, input);
  }
}
