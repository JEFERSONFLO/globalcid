import { LoginDto } from 'src/aplication/dtos/admin/login.dto';
import { Login } from 'src/domain/entities/login.entity';
export const LOGIN_REPOSITORY = 'LOGIN_REPOSITORY';
export interface LoginRepository {
  login(
    logindto: LoginDto,
    ipAddress: string,
    userAgent: string,
  ): Promise<Login>;
}
