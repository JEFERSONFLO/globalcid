export const NOTIFICATIONSCOMPANYTENANT_REPOSITORY = 'NOTIFICATIONSCOMPANYTENANT_REPOSITORY';
export interface NotificationsCompanyTenantRepository {
  findAll(adminId:string): Promise<any>;


}