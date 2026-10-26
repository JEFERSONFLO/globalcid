import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class ReplaceStaffRolePermissionsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}

export interface StaffRolePermissionsResponse {
  role: {
    id: string;
    name: string;
  };
  affectedActiveAccounts: number;
  modules: Array<{
    id: string;
    key: string;
    name: string;
    permissions: Array<{
      id: string;
      key: string;
      name: string;
      description: string;
      assigned: boolean;
    }>;
  }>;
}
