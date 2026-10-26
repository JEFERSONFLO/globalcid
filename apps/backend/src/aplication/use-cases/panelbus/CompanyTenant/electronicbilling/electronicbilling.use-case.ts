import { Injectable } from "@nestjs/common";
import { CreateElectronicBillingDto } from "src/aplication/dtos/panelbus/company-tenant/electronic-billing/electronic-billing.dto";
import { PrismaElectronicbillingRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/electronic-billing/electronicbilling.repository";
@Injectable()
export class ElectronicbillingUseCase {
  constructor(private readonly electronicbillingRepository: PrismaElectronicbillingRepository) { }

  async billingSetup(adminId: string, data: CreateElectronicBillingDto): Promise<any> {

    return this.electronicbillingRepository.billingSetup(adminId, data)
  }



  async getBillingInfo(adminId: string): Promise<any> {
    return this.electronicbillingRepository.getBillingInfo(adminId);
  }


}