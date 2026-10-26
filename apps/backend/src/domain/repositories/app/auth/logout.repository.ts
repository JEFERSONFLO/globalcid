export const LOGOUT_REPOSITORY = 'LOGOUT_REPOSITORY';
export interface LogoutRepository {
  logout(accountId: string, token: string): Promise<{ message: string }>;
}
