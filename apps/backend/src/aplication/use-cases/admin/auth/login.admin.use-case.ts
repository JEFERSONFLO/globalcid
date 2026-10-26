import { Injectable } from '@nestjs/common';
import { LoginDto } from 'src/aplication/dtos/admin/login.dto';
import { Login } from 'src/domain/entities/login.entity';
import { PrismaLoginAdminRepository } from 'src/infrastructure/persistence/prisma/admin/auth/login-admin.repository';
@Injectable()
export class LoginAdminUseCase {
  constructor(private readonly authRepository: PrismaLoginAdminRepository) { }
  async excute(
    logindto: LoginDto,
    ipAddress: string,
    userAgent: string,
  ): Promise<Login> {
    const login = await this.authRepository.login(
      logindto,
      ipAddress,
      userAgent,
    );
    return login as Login;
  }


  async logoutAdmin(token: string) {
    return this.authRepository.logoutAdmin(token)
  }

  async validateAdminToken(token: string) {
    return this.authRepository.validateAdminToken(token);
  }
}
