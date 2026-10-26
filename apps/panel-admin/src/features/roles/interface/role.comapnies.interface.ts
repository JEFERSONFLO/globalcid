export interface Permission {
    id: string;
    key: string;
    companyId: string | null;
}

export interface Permissions {
    permission: Permission;
}
export interface PublicData {
    logoUrl: string;
}
export interface Company {
    id: string;
    name: string;
    publicData: PublicData;
}
export interface RoleResponse {
    id: string;
    name: string;
    isSystem: boolean
    permissions: Permissions[];
    company: Company | null;
}
