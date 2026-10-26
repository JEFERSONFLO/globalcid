export class LoginLog {
  id!: string;
  account_id!: string;
  login_time!: Date;
  ip_address?: string;
  user_agent?: string;
  success!: boolean;
}
