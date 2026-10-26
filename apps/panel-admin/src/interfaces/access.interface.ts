export interface Role {
  id: string;
  name: string;
}

export interface Permission {
  id: string;
  key: string;
}

export interface RolePermissionsResponse {
  role: Role;
  permissions: Permission[];
}
