import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RelationshipIntention } from '@prisma/client';

export class CreateRequestDto {
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title!: string;

  @IsString()
  @MinLength(20)
  @MaxLength(1500)
  description!: string;

  @Type(() => Number)
  @IsInt()
  @Min(18)
  @Max(99)
  preferredMinAge!: number;

  @Type(() => Number)
  @IsInt()
  @Min(18)
  @Max(99)
  preferredMaxAge!: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  preferredLocation?: string;

  @IsEnum(RelationshipIntention)
  intention!: RelationshipIntention;
}
