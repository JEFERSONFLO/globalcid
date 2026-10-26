export type User = {
  id: string; // Cambiado a string para coincidir con la API
  avatar: string;
  indexId: number;
  name: string;
  email: string;
  role: "Adm" | "comum" | "visitante";
  status: "Active" | "Suspended" | "Deleted" | "PENDING" | "Inactive";
  lastLogin: string;
  joinDate: string;
  phone?: string;
  address?: string;
  bio?: string;
};
export interface WithUser extends User {
  [key: string]: any;
}
