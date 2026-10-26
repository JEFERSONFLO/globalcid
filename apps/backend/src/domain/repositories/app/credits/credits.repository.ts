export const CREDITS_REPOSITORY = 'CREDITS_REPOSITORY';
export interface CreditsRepository {
  findByIdUser(id: string): Promise<any>;
  createCredit(id: string): Promise<any>
}
