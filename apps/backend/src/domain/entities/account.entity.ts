// src/domain/entities/account.entity.ts
export class Account {
  id?: string;
  email!: string;
  phone?: string | null;
  password!: string;
  first_name?: string;
  last_name?: string;
  created_at?: Date;
  updated_at?: Date;
}
