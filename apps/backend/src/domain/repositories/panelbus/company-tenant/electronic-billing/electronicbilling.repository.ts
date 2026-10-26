import { CreateElectronicBillingDto } from "src/aplication/dtos/panelbus/company-tenant/electronic-billing/electronic-billing.dto";

export const ELECTRONICBILLING_REPOSITORY = 'ELECTRONICBILLING_REPOSITORY';
export interface ElectronicbillingRepository {
    billingSetup(adminId: string, data: CreateElectronicBillingDto): Promise<any>;


}