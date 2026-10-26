import { UserUpdateDto } from 'src/aplication/dtos/app/user/user.update.dto';
import { User } from '../../../entities/user.entity';
export const USER_REPOSITORY = 'USER_REPOSITORY';
export interface UserRepository {
  findAll(adminId: string): Promise<any>;
  findById(id: string): Promise<User>;
  create(user: User): Promise<User>;
  findByAccountId(id: string): Promise<User | null>;
  findUpdateByAccountId(accountId: string, data: UserUpdateDto);
}
