import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import type { AuthRequest } from './auth.types.js';
import {
  DeleteAccountDto,
  EmailDto,
  EmailTokenDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(202)
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('verify-email')
  verifyEmail(@Body() body: EmailTokenDto) {
    return this.authService.verifyEmail(body.token);
  }

  @Post('verification/resend')
  @HttpCode(202)
  resendVerification(@Body() body: EmailDto) {
    return this.authService.resendVerification(body);
  }

  @Post('login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.authService.login(body);
    response.cookie('everly_session', token, cookieOptions);
    return { user };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('everly_session', {
      httpOnly: cookieOptions.httpOnly,
      secure: cookieOptions.secure,
      sameSite: cookieOptions.sameSite,
      path: cookieOptions.path,
    });
    return { success: true };
  }

  @Post('password/forgot')
  @HttpCode(202)
  requestPasswordReset(@Body() body: EmailDto) {
    return this.authService.requestPasswordReset(body);
  }

  @Post('password/reset')
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  currentUser(@Req() request: AuthRequest) {
    return this.authService.getCurrentUser(request.user!.sub);
  }

  @Delete('account')
  @UseGuards(JwtAuthGuard)
  async deleteAccount(
    @Req() request: AuthRequest,
    @Body() input: DeleteAccountDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.deleteAccount(request.user!.sub, input);
    response.clearCookie('everly_session', {
      httpOnly: cookieOptions.httpOnly,
      secure: cookieOptions.secure,
      sameSite: cookieOptions.sameSite,
      path: cookieOptions.path,
    });
    return result;
  }
}
