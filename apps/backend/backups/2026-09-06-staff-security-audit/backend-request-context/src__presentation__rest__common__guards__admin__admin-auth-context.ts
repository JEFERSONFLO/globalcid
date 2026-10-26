export interface AdminAuthContext {
  id: string;
  role: {
    id: string;
    name: string;
  };
  permissions: string[];
}
