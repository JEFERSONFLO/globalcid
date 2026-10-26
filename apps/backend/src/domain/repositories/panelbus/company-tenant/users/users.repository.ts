import { ChangePassword, UpdateUserDto, UserResponse } from "src/aplication/dtos/CompanyTenant/users/users.dto";


export const USERS_REPOSITORY = 'USERS_REPOSITORY';
export interface UsersRepository {
    findAll(query: any): Promise<any>;
    me(adminId: string): Promise<UserResponse>;
    update_me(adminId: string, data: UpdateUserDto): Promise<{ message: string }>
    resetPassword(adminId: string): Promise<any>
    validationsPassword(adminId: string, data: ChangePassword): Promise<any>

    updateAvatar(adminId: string, avatar: string): Promise<any>
}