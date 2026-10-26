export interface Role {
    id: string;
    name: string;
}

export interface Permission {
    id: string;
    key: string;
}

export interface AccessItem {
    role: Role;
    permissions: Permission[];
}

export type AccessResponse = AccessItem[];
