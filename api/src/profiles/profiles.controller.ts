import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard.js';
import { DiscoverProfilesDto, UpdateProfileDto } from './profiles.dto.js';
import { ProfilesService } from './profiles.service.js';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  discover(@Query() filters: DiscoverProfilesDto, @Req() request: AuthRequest) {
    return this.profilesService.discover(filters, request.user?.sub);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMyProfile(@Req() request: AuthRequest) {
    return this.profilesService.getMyProfile(request.user!.sub);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  updateMyProfile(@Req() request: AuthRequest, @Body() input: UpdateProfileDto) {
    return this.profilesService.updateMyProfile(request.user!.sub, input);
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  getPublicProfile(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthRequest,
  ) {
    return this.profilesService.getPublicProfile(id, request.user?.sub);
  }
}
