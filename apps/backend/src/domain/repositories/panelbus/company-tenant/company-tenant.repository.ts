export const COMPANYTENANT_REPOSITORY = 'COMPANYTENANT_REPOSITORY';
export interface CompanyTenantRepository {
  findAll(accounId: string, type: string, routeId: string): Promise<any>;
  listBus(
    accounId: string,
    id: string,
    date: string,
    routeId: string,
  ): Promise<any>;
}
