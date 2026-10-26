export const NOTIFICATIONADMIN_REPOSITORY = 'NOTIFICATIONADMIN_REPOSITORY';
export interface NotificationAdminRepository {
  findAll(): Promise<any>;
}