import type { Meta } from "../../../Terminales/interfaces/Terminal.interface";

export interface RolesResponse {
    data: Roles[];
    meta: Meta;
}

export interface Roles {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    isSystem: boolean;
    createdAt: string;
    updatedAt: string;
    permissions: RolePermission[];
    company: Company | null;
}

export interface RolePermission {
    permission: Permission;
}

export interface Permission {
    id: string;
    description?: string;
    module?: string
    name?: string
    key?: string;
    companyId?: string | null;
    category?: 'read' | 'write' | 'delete' | 'admin';
}

export interface Company {
    id: string;
    name: string;
}


export interface RolCreateDto {
    name: string,
    description: string,
}
