export const USER_ADMIN_REPOSITORY = 'USER.ADMIN_REPOSITORY';
export interface UserAdminRepository {
  suspendUser(admin: any, id: string): Promise<void>;
  deleteUser(admin: any, id: string): Promise<void>;
}