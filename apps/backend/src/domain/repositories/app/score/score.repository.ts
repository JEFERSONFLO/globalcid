export const SCORE_REPOSITORY = 'SCORE_REPOSITORY';
export interface ScoreRepository {
  findById(accountId: string): Promise<any>;
  create(accountId: string): Promise<any>;
}
