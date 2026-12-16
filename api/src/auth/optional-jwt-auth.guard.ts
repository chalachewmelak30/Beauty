import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthRequest, AuthenticatedUser } from './auth.types.js';

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = request.cookies?.everly_session as string | undefined;
    if (!token) return true;
    let payload: AuthenticatedUser;
    try {
      payload = await this.jwtService.verifyAsync<AuthenticatedUser>(token);
    } catch {
      return true;
    }
    if (!payload.sub || !Number.isInteger(payload.ver)) return true;
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { role: true, tokenVersion: true, isSuspended: true, deletedAt: true },
    });
    if (user && !user.isSuspended && !user.deletedAt && user.tokenVersion === payload.ver) {
      request.user = { sub: payload.sub, role: user.role, ver: user.tokenVersion };
    }
    return true;
  }
}
