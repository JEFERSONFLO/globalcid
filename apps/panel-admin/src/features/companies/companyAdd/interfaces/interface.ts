import type { Types } from "../types/types";

export interface CompanyFormValues {
    company_email: string;
    user_email: string;
    payer_email: string;
    subscriptionId: string;
    company_name: string;
    ruc_nit: string;
    phone: string;
    address: string;
    contact_person: string;
    user_name: string;
    user_phone: string;
    use_same_email: boolean;
    type: Types;
}


export interface RucValidationState {
    isValid: boolean;
    isChecking: boolean;
    error: string;
}