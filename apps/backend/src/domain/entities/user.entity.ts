import { Role, Status }  from 'generated/prisma/client';
import { Account } from './account.entity';
export class User {
  id?: string;
  account_id!: string;
  dni?: string;
  first_name!: string;
  last_name!: string;
  address?: string;
  profile_completed?: boolean;
  created_at?: Date;
  updated_at?: Date;
  account?: Account;
  avatar?: string;
}


export class UserAll {
  id!: string;
  indexId!: number;
  avatar!: string | null;
  name!: string;
  email!: string;
  role!: Role;
  status!: Status;
  lastLogin!: string;
  joinDate!: string;
  phone?: string | null;
  address?: string;
  bio?: string;
}
