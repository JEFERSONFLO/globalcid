// src/common/decorators/current-account.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentAccount = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.id) {
      throw new Error('Cuenta no autenticada o inválida');
    }
    return user;
  },
);
