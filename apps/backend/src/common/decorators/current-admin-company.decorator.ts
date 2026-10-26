// src/common/decorators/current-admin.decorator.ts
import {
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

export interface AdminCompanyCurrent {
  id: string,
  role: {
    id: string,
    name: string,
    companyId: string | null,
    isSystem: boolean,
    updatedAt: string
    createdAt: string,
  }
}


export const CurrentAdminCompany = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.id) {
      throw new ForbiddenException('Cuenta no autenticada o inválida');
    }
    console.log(
      'rol de administrador que ingreso a este recurso',
      user.role.name,
    );

    return user as AdminCompanyCurrent;
  },
);

export const CurrentAdminCompanyUserComun = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.id) {
      throw new ForbiddenException('Cuenta no autenticada o inválida');
    }
    console.log(
      'rol de administrador que ingreso a este recurso',
      user.role.name,
    );

    return user;
  },
);
