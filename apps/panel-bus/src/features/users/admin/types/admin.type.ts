import type { Meta } from "../../../Terminales/interfaces/Terminal.interface";

export type RolesAdmin = | "ADMIN" | "SUBADMIN" | "COLLABORATOR" | "CASHIER"


export interface AdminSession {
  isActive: boolean;
  createdAt: string;
  expiresAt: string;
}
export interface AdminUserResponse {
    data: AdminUser[]
    meta: Meta
}
export interface AdminUser {
  id: string;
  first_name:string,
  last_name: string;
  avatar: string
  email: string;
  role: "ADMIN" | "USER" | string;
  isActive: boolean;
  sessions: AdminSession[];
  lastConnection: string;
}

export interface UpdateUserAdm {
  first_name: string;
  last_name: string;
  email: string;
}