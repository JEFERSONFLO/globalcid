import {
  RecoverPassword,
  ResetPassword,
} from 'src/aplication/interfaces/recoverPassword.interface';
import { ValidCode } from 'src/aplication/interfaces/validateCode.interface';

export const RECOVERPASSWORD_REPOSITORY = 'RECOVERPASSWORD_REPOSITORY';
export interface RecoverPasswordRepository {
  recoverPassword(recoverPassword: RecoverPassword): Promise<any>;
  validateCode(code: ValidCode): Promise<any>;
  resetPassword(data: ResetPassword): Promise<any>;
}
