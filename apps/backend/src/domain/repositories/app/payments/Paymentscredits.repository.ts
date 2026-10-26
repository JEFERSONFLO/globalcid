export const PAYMENTSCREDITS_REPOSITORY = 'PAYMENTSCREDITS_REPOSITORY';
export interface PaymentscreditsRepository {
    findAll(query: any): Promise<any>;


}