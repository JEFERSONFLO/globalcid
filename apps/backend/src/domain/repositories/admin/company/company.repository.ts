export const COMPANY_REPOSITORY = 'COMPANY_REPOSITORY';
export interface CompanyRepository {
    findAll(query: any): Promise<any>;

}