export const ACCESS_REPOSITORY = 'ACCESS_REPOSITORY';
export interface AccessRepository {

    myAccess(companyUserId: string): Promise<any>;
} 