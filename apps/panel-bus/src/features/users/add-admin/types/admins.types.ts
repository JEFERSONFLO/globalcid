
// Contrato POST /company/bus/admin/users (CreatePanelBusUserDto).
export type AdminDto = {
    dni: string;
    first_name: string;
    last_name: string;
    phone?: string;
    email: string;
    address?: string;
    password: string;
    role: string;
};

export type AdminFormValues = AdminDto & { confirmPassword: string };



export type Permission = {
    id: string;
    name: string;
    description: string;
};

export type PermissionCategory = {
    id: string;
    name: string;
    description: string;
    permissions: Permission[];
};

export type PermissionsResponse = PermissionCategory[];
