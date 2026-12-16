import {
  IsEmail,
  IsEnum,
  IsISO8601,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

export enum AccountGender {
  WOMAN = 'WOMAN',
  MAN = 'MAN',
  NON_BINARY = 'NON_BINARY',
  SELF_DESCRIBED = 'SELF_DESCRIBED',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  fullName!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(7)
  @MaxLength(32)
  phone!: string;

  @IsISO8601({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  dateOfBirth!: string;

  @IsEnum(AccountGender)
  gender!: AccountGender;

  @IsString()
  @MinLength(10)
  @MaxLength(128)
  password!: string;
}

export class LoginDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class EmailTokenDto {
  @IsString()
  @MinLength(32)
  @MaxLength(200)
  token!: string;
}

export class EmailDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto extends EmailTokenDto {
  @IsString()
  @MinLength(10)
  @MaxLength(128)
  password!: string;
}

export class DeleteAccountDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}
