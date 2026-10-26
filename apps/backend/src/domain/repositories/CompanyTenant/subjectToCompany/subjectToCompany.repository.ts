import {
    CreateBusDto,
    CreateBusServiceDto
} from 'src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case';

export const SUBJECTTOCOMPANY_REPOSITORY = 'SUBJECTTOCOMPANY_REPOSITORY';
export interface SubjectToCompanyRepository {
    findAll(query: any): Promise<any>;
  
    
}
