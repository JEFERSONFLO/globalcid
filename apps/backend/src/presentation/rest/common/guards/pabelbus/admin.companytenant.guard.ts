import {
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { prisma } from 'src/lib/prisma';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';
import { hashOpaqueSession } from 'src/utils/auth/opaque-session';


@Injectable()
export class AdmincompanyTenantJwtGuard extends AuthGuard('jwt') {


    constructor() {
        super();
    }

    async canActivate(context: ExecutionContext) {
        const request = context.switchToHttp().getRequest();
        const token = request.cookies?.[BUS_SESSION_COOKIE];
        if (!token) {
            throw new UnauthorizedException(
                'No tienes autorización para acceder a este recurso',
            );
        }

        // 🔹 Buscar sesión de admin activa en Prisma
        const session = await prisma.companyUserSession.findFirst({
            where: { token: hashOpaqueSession(token), isActive: true },
            select: {
                id: true,
                token: true,
                isActive: true,
                expiresAt: true,
                companyUser: {
                    select: {
                        id: true,
                        companyId: true,
                        isActive: true,
                        company: { select: { status: true } },
                        role: true,
                    },
                },
            },
        });

        if (!session) {
            throw new UnauthorizedException('Sesión inválida o inactiva');
        }

        // 🔹 Validar expiración
        if (session.expiresAt < new Date()) {
            await prisma.companyUserSession.update({
                where: { id: session.id },
                data: { isActive: false },
            });
            throw new UnauthorizedException('Sesión expirada');
        }

        // Una cookie aun activa nunca autoriza una cuenta o rol desactivados.
        const user = session.companyUser;
        if (!user.isActive || user.company.status !== 'ACTIVE' || !user.role?.isActive ||
            (user.role.companyId !== null && user.role.companyId !== user.companyId)) {
            throw new UnauthorizedException('Cuenta o rol desactivado');
        }

        // 🔹 Adjuntar admin al request
        request.user = session.companyUser;

        return true;
    }
}
