export interface AdminAuthContext {
  id: string;
  sessionId: string;
  role: {
    id: string;
    name: string;
  };
  permissions: string[];
}
