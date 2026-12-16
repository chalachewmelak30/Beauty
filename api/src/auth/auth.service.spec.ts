import { Test } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountGender } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { EmailService } from './email.service.js';
import { CloudinaryService } from '../storage/cloudinary.service.js';

describe('AuthService', () => {
  const prisma = {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
  };
  const emailService = {
    assertConfigured: vi.fn(),
    sendVerification: vi.fn(),
  };
  let authService: AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: { signAsync: vi.fn() } },
        { provide: EmailService, useValue: emailService },
        { provide: CloudinaryService, useValue: { remove: vi.fn() } },
      ],
    }).compile();
    authService = module.get(AuthService);
  });

  const registration = (dateOfBirth: string) => ({
    fullName: 'Example Member',
    email: 'member@example.com',
    phone: '+15555550123',
    dateOfBirth,
    gender: AccountGender.WOMAN,
    password: 'a-long-and-unique-password',
  });

  it('rejects under-18 registrations before touching account services', async () => {
    await expect(authService.register(registration('2010-01-01'))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(emailService.assertConfigured).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('allows registration on the exact eighteenth birthday', async () => {
    const now = new Date();
    const birthday = new Date(
      Date.UTC(now.getUTCFullYear() - 18, now.getUTCMonth(), now.getUTCDate()),
    )
      .toISOString()
      .slice(0, 10);
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({ id: 'member-id' });

    await expect(authService.register(registration(birthday))).resolves.toEqual({
      emailVerificationRequired: true,
    });
    expect(prisma.user.create).toHaveBeenCalledTimes(1);
    expect(emailService.sendVerification).toHaveBeenCalledWith(
      'member@example.com',
      expect.any(String),
    );
  });
});
