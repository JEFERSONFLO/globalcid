import { Injectable } from '@nestjs/common';
import { CompanyType, TravelType, VehicleTypeCompany } from 'generated/prisma/client';
import { UpdateCompanyDto } from 'src/aplication/dtos/panelbus/company-tenant/update-company.dto';
import { PrismaCompanyTenantRepository } from 'src/infrastructure/persistence/prisma/panelbus/company-tenant/company-tenant.repository';
@Injectable()
export class CompanyTenantUseCase {
  constructor(
    private readonly CompanyTenantRepository: PrismaCompanyTenantRepository,
  ) { }

  async execute(): Promise<any> {
    // Validate credentials
    return;
  }

  async findAll(accounId: string, type: CompanyType, routeId: string) {
    return this.CompanyTenantRepository.findAll(accounId, type, routeId);
  }
  async listBus(accounId: string, id: string, date: string, routeId: string, travelType?: TravelType, vehicleTypeCompany?: VehicleTypeCompany) {
    return this.CompanyTenantRepository.listBus(accounId, id, date, routeId, travelType, vehicleTypeCompany);
  }

  async liscars(accounId: string, id: string, date: string, routeId: string) {
    return this.CompanyTenantRepository.liscars(accounId, id, date, routeId);
  }

}
