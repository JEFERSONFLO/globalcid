export type Typo = "ONE_TIME" | "SUBSCRIPTION" | "CONNECT_ACCOUNT" | "BUSINESS_SUBSCRIPTION";
export interface PaymentGatewayDto {
    type: Typo;
    mpAccessTokenProd: string;
    mpClientIdProd: string;
    mpClientSecretProd: string;
    mpPublicKeyProd: string

    mpAccessTokenSandbox: string;
    mpClientIdSandbox: string;
    mpClientSecretSandbox: string;
    mpPublicKeySandbox: string
    useSandbox: boolean;

}


export interface PaymentGatewayResponse {
    id: string;
    companyId: string;
    type: Typo;
    mpAccessTokenProd: string;
    mpClientIdProd: string;
    mpClientSecretProd: string;
    mpPublicKeyProd: string

    mpAccessTokenSandbox: string;
    mpClientIdSandbox: string;
    mpClientSecretSandbox: string;
    mpPublicKeySandbox: string
    useSandbox: boolean;
    createdAt: string;
    updatedAt: string;
}

export type UpdatePaymentGatewayDto = Partial<PaymentGatewayDto>;
