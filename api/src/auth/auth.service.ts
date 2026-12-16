import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  EmailDto,
  DeleteAccountDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './auth.dto.js';
import { EmailService } from './email.service.js';
import { CloudinaryService } from '../storage/cloudinary.service.js';

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
const dummyPasswordHash = argon2.hash('everly-invalid-account-password');

function isAdult(value: Date) {
  const today = new Date();
  const cutoff = new Date(
    Date.UTC(today.getUTCFullYear() - 18, today.getUTCMonth(), today.getUTCDate()),
  );
  return value <= cutoff;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async register(input: RegisterDto) {
    const dateOfBirth = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dateOfBirth.getTime()) || !isAdult(dateOfBirth)) {
      throw new UnauthorizedException('You must be at least 18 years old to create an account.');
    }

    this.emailService.assertConfigured();
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, emailVerifiedAt: true },
    });
    if (existing) {
      if (!existing.emailVerifiedAt) await this.sendVerification(existing.id, email);
      return { emailVerificationRequired: true };
    }

    const rawToken = randomBytes(32).toString('base64url');
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });

    try {
      await this.prisma.user.create({
        data: {
          fullName: input.fullName.trim(),
          email,
          phone: input.phone.trim(),
          dateOfBirth,
          gender: input.gender,
          passwordHash,
          emailVerificationTokenHash: hashToken(rawToken),
          emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          profile: { create: {} },
        },
      });
      await this.emailService.sendVerification(email, rawToken);
      return { emailVerificationRequired: true };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return { emailVerificationRequired: true };
      }
      throw error;
    }
  }

  async verifyEmail(token: string) {
    const user = await this.prisma.user.findUnique({
      where: { emailVerificationTokenHash: hashToken(token) },
      select: { id: true, emailVerificationExpiresAt: true },
    });
    if (!user || !user.emailVerificationExpiresAt || user.emailVerificationExpiresAt <= new Date()) {
      throw new UnauthorizedException('This verification link is invalid or has expired.');
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerifiedAt: new Date(),
        emailVerificationTokenHash: null,
        emailVerificationExpiresAt: null,
      },
    });
    return { verified: true };
  }

  async resendVerification(input: EmailDto) {
    this.emailService.assertConfigured();
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.trim().toLowerCase() },
      select: { id: true, email: true, emailVerifiedAt: true },
    });
    if (user && !user.emailVerifiedAt) await this.sendVerification(user.id, user.email);
    return { message: 'If that account needs verification, an email will be sent.' };
  }

  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.trim().toLowerCase() },
      select: {
        id: true,
        role: true,
        fullName: true,
        passwordHash: true,
        emailVerifiedAt: true,
        tokenVersion: true,
        isSuspended: true,
        deletedAt: true,
      },
    });
    const valid = await argon2.verify(
      user?.passwordHash ?? (await dummyPasswordHash),
      input.password,
    );
    if (!user || !valid) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    if (!user.emailVerifiedAt) {
      throw new UnauthorizedException('Please verify your email before signing in.');
    }
    if (user.isSuspended || user.deletedAt) {
      throw new UnauthorizedException('This account is not available.');
    }
    const token = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role,
      ver: user.tokenVersion,
    });
    return {
      user: { id: user.id, role: user.role, fullName: user.fullName },
      token,
    };
  }

  async requestPasswordReset(input: EmailDto) {
    this.emailService.assertConfigured();
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.trim().toLowerCase() },
      select: { id: true, email: true, emailVerifiedAt: true },
    });
    if (user?.emailVerifiedAt) {
      const token = randomBytes(32).toString('base64url');
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetTokenHash: hashToken(token),
          passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
      await this.emailService.sendPasswordReset(user.email, token);
    }
    return { message: 'If an account exists for that email, a reset link will be sent.' };
  }

  async resetPassword(input: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { passwordResetTokenHash: hashToken(input.token) },
      select: { id: true, passwordResetExpiresAt: true },
    });
    if (!user || !user.passwordResetExpiresAt || user.passwordResetExpiresAt <= new Date()) {
      throw new UnauthorizedException('This reset link is invalid or has expired.');
    }
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
      },
    });
    return { passwordReset: true };
  }

  getCurrentUser(id: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id },
      select: { id: true, role: true, fullName: true, email: true },
    });
  }

  async deleteAccount(userId: string, input: DeleteAccountDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });
    if (!user || !(await argon2.verify(user.passwordHash, input.password))) {
      throw new UnauthorizedException('Password is incorrect.');
    }
    const photos = await this.prisma.profilePhoto.findMany({
      where: { userId },
      select: { cloudinaryPublicId: true },
    });
    for (const photo of photos) await this.cloudinary.remove(photo.cloudinaryPublicId);
    await this.prisma.user.delete({ where: { id: userId } });
    return { deleted: true };
  }

  private async sendVerification(userId: string, email: string) {
    const token = randomBytes(32).toString('base64url');
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        emailVerificationTokenHash: hashToken(token),
        emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    await this.emailService.sendVerification(email, token);
  }
}
