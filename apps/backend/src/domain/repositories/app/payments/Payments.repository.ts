export const PAYMENTS_REPOSITORY = 'PAYMENTS_REPOSITORY';
export interface PaymentsRepository {
    findAll(query: any): Promise<any>;


}