import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'everly:roles';
export const Roles = (...roles: ('MEMBER' | 'ADMIN')[]) =>
  SetMetadata(ROLES_KEY, roles);
