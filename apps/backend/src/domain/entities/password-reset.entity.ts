export class PasswordReset {
  id!: string;
  account_id!: string;
  token!: string;
  expires_at!: Date;
  used!: boolean;
  created_at!: Date;
}
