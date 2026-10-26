export interface Role {
  name: string;
}
export interface Terminal {
  id: string;
  name: string;
}
export interface CashRegister {
  id: string;
  name: string;
  code: string;
}
export interface CompanyUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
}
export interface CashiersResponse {
  id: string;
  companyUser: CompanyUser;
  terminal: Terminal;
  cashRegister: CashRegister;
  assignedCashRegisterAt: string;
  assignedTerminalAt: string;
}
