import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter?: Transporter;

  assertConfigured() {
    const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM'];
    const missing = required.filter((name) => !process.env[name]);
    if (missing.length) {
      throw new ServiceUnavailableException(
        'Email delivery is not configured. Account verification and password recovery are unavailable.',
      );
    }
    if (!process.env.WEB_ORIGIN) {
      throw new ServiceUnavailableException('WEB_ORIGIN is required for secure account emails.');
    }
  }

  async sendVerification(to: string, token: string) {
    this.assertConfigured();
    const url = new URL('/verify-email', process.env.WEB_ORIGIN);
    url.searchParams.set('token', token);
    await this.getTransporter().sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject: 'Verify your Everly email',
      text: `Welcome to Everly. Verify your email within 24 hours: ${url.toString()}`,
      html: `<p>Welcome to Everly.</p><p><a href="${url.toString()}">Verify your email address</a></p><p>This link expires in 24 hours. If you did not create an account, you can ignore this message.</p>`,
    });
  }

  async sendPasswordReset(to: string, token: string) {
    this.assertConfigured();
    const url = new URL('/reset-password', process.env.WEB_ORIGIN);
    url.searchParams.set('token', token);
    await this.getTransporter().sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject: 'Reset your Everly password',
      text: `Reset your Everly password within 30 minutes: ${url.toString()}`,
      html: `<p>A password reset was requested for your Everly account.</p><p><a href="${url.toString()}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request it, you can ignore this message.</p>`,
    });
  }

  private getTransporter() {
    if (!this.transporter) {
      const port = Number(process.env.SMTP_PORT);
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new ServiceUnavailableException('SMTP_PORT must be a valid port number.');
      }
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    }
    return this.transporter;
  }
}
