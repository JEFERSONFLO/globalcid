export interface PaymentPreference {
    id: string;
    quantity: number;
}

export interface PaymentPreferenceResponse {
    preferenceId: string;
    checkoutUrl: string;
}