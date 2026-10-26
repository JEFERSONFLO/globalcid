import { Account } from '../../../entities/account.entity';
export const ACCOUNT_REPOSITORY = 'ACCOUNT_REPOSITORY';
export interface AccountRepository {
  findAll(): Promise<Account[]>;
  findById(id: string): Promise<Account | null>;
  create(account: Account): Promise<Account>;
  validAccount(email: string): Promise<void>;
  deleteAccount(id: string): Promise<{ message: string }>;
  validDeleteAccountMe(
    id: string,
    validationCode: string,
  ): Promise<{ message: string }>;
  deleteAccountById(
    id: string,
    accountId: string,
  ): Promise<{ message: string }>;
}
