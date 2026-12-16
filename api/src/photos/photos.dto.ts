import { IsBoolean, IsOptional } from 'class-validator';

export class UpdatePhotoConsentDto {
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean()
  isMain?: boolean;
}
