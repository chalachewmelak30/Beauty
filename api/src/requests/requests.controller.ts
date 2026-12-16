import {
  Body,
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
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard.js';
import { CreateRequestDto } from './requests.dto.js';
import { RequestsService } from './requests.service.js';

@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  list(@Req() request: AuthRequest) {
    return this.requestsService.list(request.user?.sub);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  listMine(@Req() request: AuthRequest) {
    return this.requestsService.listMine(request.user!.sub);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() request: AuthRequest, @Body() input: CreateRequestDto) {
    return this.requestsService.create(request.user!.sub, input);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.requestsService.remove(request.user!.sub, id);
  }
}
