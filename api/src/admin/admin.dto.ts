import { IsBoolean, IsEnum } from 'class-validator';
import { ReportStatus } from '@prisma/client';

export class UpdateReportStatusDto {
  @IsEnum(ReportStatus)
  status!: ReportStatus;
}

export class UpdateSuspensionDto {
  @IsBoolean()
  suspended!: boolean;
}
