import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { generateOpaqueSession, hashOpaqueSession } from 'src/utils/auth/opaque-session';
import { LoginDto } from 'src/aplication/dtos/panelbus/dashboard-bus/auth/login.dto';
import { AuthDashboardBusRepository } from 'src/domain/repositories/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository';
import { prisma } from 'src/lib/prisma';
@Injectable()
export class PrismaAuthDashboardBusRepository
  implements AuthDashboardBusRepository {
  constructor(
    private readonly jwtService: JwtService,
    // private readonly emailRepository: MailService,
  ) { }

  async login(
    logindto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<any> {
    const account = await prisma.companyUser.findUnique({
      where: { email: logindto.email },
      select: {
        id: true,
        isActive: true,
        role: {
          select: {
            name: true,
            isActive: true,
            companyId: true,
          }
        },
        password: true,
        email: true,
        company: {
          select: {
            id: true,
            status: true,
            type: true,
          },
        },
      },
    });

    if (!account) {
      await prisma.loginLog.create({
        data: {
          account_id: null,
          login_time: new Date(),
          ip_address: ipAddress,
          user_agent: userAgent,
          success: false,
        },
      });
      throw new UnauthorizedException('El correo no está registrado');
    }


    if (account.isActive === false) {
      throw new ForbiddenException(
        'Tu cuenta no se encuentra activada, consulta con soporte para solucionarlo en caso de que sea un error.',
      );
    }
    if (!account.role || !account.role.isActive ||
        (account.role.companyId !== null && account.role.companyId !== account.company.id)) {
      throw new ForbiddenException('Tu rol está desactivado o no es válido para esta empresa');
    }
    if (account.company.status !== 'ACTIVE') {
      throw new ForbiddenException(
        'Tu empresa no esta activa; consulta con soporte para obtener mas informacion.',
      );
    }
    const isPasswordValid = await bcrypt.compare(logindto.password, account.password!);

    

    if (!isPasswordValid) {
      throw new ForbiddenException("La contraseña es incorrecta.")
    }
    await prisma.companyUserSession.updateMany({
      where: {
        companyUserId: account.id,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });
    const sessionDuration = logindto.remember_session ? 20 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + sessionDuration);
    const { token, digest } = generateOpaqueSession();

    await prisma.companyUserSession.create({
      data: {
        companyUserId: account.id,
        token: digest,
        expiresAt: expiresAt,
        isActive: true,
      },
    });

    return { access_token: token, type: account.company.type };
  }

  async validateAdminToken(token: string) {
    const session = await prisma.companyUserSession.findUnique({
      where: { token: hashOpaqueSession(token) },
      select: {
        id: true,
        isActive: true,
        expiresAt: true,
        companyUser: {
          select: {
            companyId: true,
            isActive: true,
            company: { select: { status: true } },
            role: { select: { isActive: true, companyId: true } },
          },
        },
      },
    });

    if (!session) {
      throw new UnauthorizedException('Token no encontrado en DB');
    }

    if (!session.isActive || !session.companyUser.isActive ||
        session.companyUser.company.status !== 'ACTIVE' ||
        !session.companyUser.role?.isActive ||
        (session.companyUser.role.companyId !== null &&
         session.companyUser.role.companyId !== session.companyUser.companyId)) {
      throw new UnauthorizedException('Sesión inactiva');
    }

    if (session.expiresAt < new Date()) {
      throw new UnauthorizedException('Token expirado');
    }

    return session;
  }

  async logoutAdmin(token: string) {
    const session = await prisma.companyUserSession.findUnique({
      where: { token: hashOpaqueSession(token) },
    });
    if (!session) {
      throw new BadRequestException('No se encontro sesion activa');
    }
    const sessionupdate = await prisma.companyUserSession.update({
      where: { id: session?.id },
      data: {
        isActive: false,
      },
    });
    return true;
  }

}
