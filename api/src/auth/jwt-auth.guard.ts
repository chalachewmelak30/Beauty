import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthRequest, AuthenticatedUser } from './auth.types.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = request.cookies?.everly_session as string | undefined;
    if (!token) throw new UnauthorizedException('Please sign in to continue.');

    try {
      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(token);
      if (!payload.sub || !Number.isInteger(payload.ver)) {
        throw new UnauthorizedException('Your session is invalid. Please sign in again.');
      }
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { role: true, tokenVersion: true, isSuspended: true, deletedAt: true },
      });
      if (
        !user ||
        user.isSuspended ||
        user.deletedAt ||
        user.tokenVersion !== payload.ver
      ) {
        throw new UnauthorizedException('Your session is no longer active.');
      }
      request.user = { sub: payload.sub, role: user.role, ver: user.tokenVersion };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }
  }
}
