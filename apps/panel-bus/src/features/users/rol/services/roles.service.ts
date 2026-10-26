import { api } from "../../../../services/axiosInstance";
import type { PermissionsResponse } from "../interface/permission.interface";
import type { RoleAssingDto } from "../interface/roles.assing.interface";
import type { RolCreateDto, RolesResponse } from "../interface/roles.interface";

export const RolesService = async (page: number, limit: number): Promise<RolesResponse> => {
    try {
        const response = await api.get(`/company/access/roles/all`, { params: { page, limit } });
        return response.data;
    } catch (error) {
        console.error("Error fetching all roles:", error);
        throw error;
    }
};

// El backend entrega como maximo 500 por pagina. Obtenerlas todas antes de
// mostrar el selector para no ocultar permisos de paginas posteriores.
export const PermissionsService = async (): Promise<PermissionsResponse> => {
    const limit = 500;
    const fetchPage = async (page: number): Promise<PermissionsResponse> => {
        const response = await api.get<PermissionsResponse>("/company/access/permissions/all", {
            params: { page, limit },
        });
        return response.data;
    };

    try {
        const firstPage = await fetchPage(1);
        const data = [...firstPage.data];
        for (let page = 2; page <= firstPage.meta.lastPage; page++) {
            const nextPage = await fetchPage(page);
            data.push(...nextPage.data);
        }
        // Evitar una lista parcialmente cargada si cambia o falla la paginacion.
        if (data.length < firstPage.meta.total) {
            throw new Error("La lista de permisos no se cargo completamente. Vuelve a intentarlo.");
        }
        return { ...firstPage, data };
    } catch (error) {
        console.error("Error fetching all permissions:", error);
        throw error;
    }
};

export const RolesAssingService = async (data: RoleAssingDto): Promise<any> => {
    try {
        const response = await api.post(
            "/company/access/role/assign-permission",
            data,
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching:", error);
        throw error;
    }
};

/* /company/access/create/rol */
export const CreateRolService = async (data: RolCreateDto) => {
    try {
        const response = await api.post(
            "/company/access/create/rol",
            data,
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching:", error);
        throw error;
    }
}

export const ToggleRolService = async (id: string) => {
    try {
        const response = await api.post(
            `/company/access/roles/toggle/status?id=${id}`,
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching:", error);
        throw error;
    }
}

""