import type { Meta } from "../../../Terminales/interfaces/Terminal.interface";

export interface PermissionsResponse {
    data: Permission[];
    meta: Meta;

}
export interface Permission {
    id: string,
    key: string,
    name: string | null
}