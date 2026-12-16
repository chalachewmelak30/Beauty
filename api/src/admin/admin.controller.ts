import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpdateReportStatusDto, UpdateSuspensionDto } from './admin.dto.js';
import { AdminService } from './admin.service.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('reports')
  listReports() {
    return this.adminService.listReports();
  }

  @Patch('reports/:id')
  updateReport(@Param('id', ParseUUIDPipe) id: string, @Body() input: UpdateReportStatusDto) {
    return this.adminService.updateReport(id, input);
  }

  @Patch('users/:id/suspension')
  updateSuspension(@Param('id', ParseUUIDPipe) id: string, @Body() input: UpdateSuspensionDto) {
    return this.adminService.updateSuspension(id, input);
  }

  @Delete('requests/:id')
  removeRequest(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.removeRequest(id);
  }
}
