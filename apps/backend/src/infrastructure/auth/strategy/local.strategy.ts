import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { Login } from 'src/domain/entities/login.entity';
/* import { PrismaLoginRepository } from '../../persistence/prisma/app/auth/login.repository'; */

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  /*  constructor(private prismaLoginRepository: PrismaLoginRepository) {
     super({
       usernameField: 'email',
     });
   } */

  /*  async validate(email: string, password: string): Promise<Login> {
     const ipAddress = '';
     const userAgent = '';
     const user = await this.prismaLoginRepository.login(
       email,
       password,
       ipAddress,
       userAgent,
     );
     if (!user) {
       throw new UnauthorizedException();
     }
     return user;
   } */
}
