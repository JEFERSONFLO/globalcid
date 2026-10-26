// src/common/decorators/current-admin.decorator.ts
import {
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { AdminAuthContext } from 'src/presentation/rest/common/guards/admin/admin-auth-context';

export const CurrentAdmin = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AdminAuthContext => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.id) {
      throw new ForbiddenException('Cuenta no autenticada o inválida');
    }

    return user;
  },
);
