import type { Types } from "../../../features/companies/companyAdd/types/types";
import type { BillingType } from "../services/Pricing.service";
export interface Feature {
    name: string;
}
export type Status = "Active" | "Deleted"
export interface Plan {
    id: string;
    name: string;
    description: string;
    maxVehicles: number | null;
    unlimitedVehicles: boolean;
    cost: number;
    hasMonthly: boolean;
    hasAnnual: boolean;
    discount: number;
    status: Status
    featuresPivot: { feature: Feature }[];
    type: Types
    billingType: BillingType
}

export interface SubscriptionPayment {
    payer_email: string;
    subscriptionId: string;
    company_name: string;
    ruc_nit: string;
    phone: string;
    address: string;
    contact_person: string;
}
export interface CreateSubscriptionResponse {
    init_point?: string;
    message?: string;
}
