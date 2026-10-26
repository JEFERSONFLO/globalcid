import { Decimal } from "@prisma/client/runtime/client";


export const PAYMENTRETRY_REPOSITORY = 'PAYMENTRETRY_REPOSITORY';
export interface PaymentRetryRepository {
    paymentRetry(accountId: string, id: string): Promise<any>

    validateReservation(accountId: string, id: string): Promise<ValidateReservationResult>
}


export interface ValidateReservationResult {
    reservation: {
        id: string;
        totalPrice: Decimal | null;
        busAvailability: {
            id: string;
            busId: string;
        };
    };
    valid: boolean;
    billingType: "COMMISSION" | "SUBSCRIPTION";

}
