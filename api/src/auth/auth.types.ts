export type AuthenticatedUser = {
  sub: string;
  role: 'MEMBER' | 'ADMIN';
  ver: number;
};

import type { Request } from 'express';

export type AuthRequest = Request & {
  cookies?: Record<string, unknown>;
  user?: AuthenticatedUser;
};
