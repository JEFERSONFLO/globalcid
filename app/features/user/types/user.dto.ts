export type UserMeResponse = {
  id: string;
  first_name: string;
  last_name: string;
  dni: string;
  created_at: string;
  account: Account;
  avatar: string;
};
export type Account = {
  id: string;
  email: string;
  phone: string;
};
