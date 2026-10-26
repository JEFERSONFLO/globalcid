import { Injectable } from '@nestjs/common';
import { Login } from 'src/domain/entities/login.entity';

import { LoginDto } from 'src/aplication/dtos/app/app.login.dto';
import { PrismaLoginRepository } from 'src/infrastructure/persistence/prisma/app/auth/login.repository';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly loginRepository: PrismaLoginRepository,
  ) { }

  excute(
    dto: LoginDto,
    ipAddress: string,
    userAgent: string,
  ): Promise<Login> {
    return this.loginRepository.login(
      dto,
      ipAddress,
      userAgent,
    );
  }
}
