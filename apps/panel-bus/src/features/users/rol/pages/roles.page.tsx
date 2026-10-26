import { Add } from "@mui/icons-material";
import { useTheme } from "@mui/material";
import { CheckCircle, Edit, XCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { HeaderSection } from "../../../../ui/HeaderSection";
import { useAccess } from "../../../../hooks/useAccess";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";
import CrearRolesModal from "../components/modals/add-rol.modal";
import EditRoleModal from "../components/modals/editar-role.modal";
import { useRoles, useToggleRol } from "../hook/useRoles";
import type {
    Roles
} from "../interface/roles.interface";
// Esta página conserva la misma ruta, pero evita ejecutar consultas administrativas
// cuando el usuario autenticado no tiene el rol ADMIN.
const RolesPage = () => {
    const { data: access, isLoading, isError } = useAccess();

    if (isLoading) {
        return <div role="status" className="p-6">Verificando permisos...</div>;
    }

    if (isError) {
        return <div role="alert" className="p-6">No fue posible verificar tus permisos. Vuelve a intentarlo.</div>;
    }

    if (access?.[0]?.role?.name !== "ADMIN") {
        return <div role="alert" className="p-6">Acceso denegado. Solo el ADMIN de la empresa puede administrar roles y permisos.</div>;
    }

    return <RolesAdminContent />;
};

const RolesAdminContent = () => {
    const theme = useTheme();

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };
    const { data: roles, isLoading, isError } = useRoles(page, limit);
    const [openCreateModal, setOpenCreateModal] = useState(false)
    const [showModal, setShowModal] = useState(false);
    const [editingRole, setEditingRole] = useState<Roles | null>(null);
    const { mutate, /* isPending */ } = useToggleRol()

    const deleteRole = (roleId: string) => {
        mutate(roleId, {
            onSuccess() {
            }
        })
    };

    const openEditModal = (role: Roles) => {
        setEditingRole(role);
        setShowModal(true);
    };
    const data = [
        {
            label: "Rol",
            key: "name",
        },
        {
            label: "Descripción",
            key: "description",
            render: (_: any, row: Roles) => (
                <div className="max-w-xs truncate" title={row.description}>
                    <span>{row.description}</span>
                </div>
            ),
        },
        {
            label: "Permisos",
            key: "id",
            render: (_: any, row: Roles) => (
                <div className="flex flex-wrap items-center gap-1">
                    {row.permissions.slice(0, 3).map(({ permission }) => (
                        <span
                            key={permission.id}
                            className="px-2 py-1 text-xs bg-green-100/90 text-gray-600 rounded"
                        >
                            {permission.name?.trim() || permission.key || "Sin nombre"}
                        </span>
                    ))}

                    {row.permissions.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-green-100/90 text-gray-600 rounded">
                            +{row.permissions.length - 3} más
                        </span>
                    )}
                </div>
            ),
        },
        {
            label: "Sistema",
            key: "isSystem",
        },
        {
            label: "Estado",
            key: "isActive",
        },
        {
            label: "Acciones",
            key: "id",
            render: (_, row: Roles) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => openEditModal(row)}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: theme.palette.info.main + "20",
                            color: theme.palette.info.main,
                        }}
                        title="ver"
                    >
                        <Edit size={16} />
                    </button>
                    <button
                        onClick={() => deleteRole(row.id)}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: row.isActive
                                ? theme.palette.warning.main + "20"
                                : theme.palette.success.main + "20",
                            color: row.isActive
                                ? theme.palette.warning.main
                                : theme.palette.success.main,
                        }}
                        title={row.isActive ? "Desactivar" : "Activar"}
                    >
                        {row.isActive ? <XCircle size={16} /> : <CheckCircle size={16} />}
                    </button>
                </div>
            ),
        },
    ] satisfies Array<{
        label: string;
        key: keyof Roles | "terminal.name";
        render?: (value: any, row: any) => ReactNode;
    }>;

    const headers: HeaderItems[] = data;
    if (isError) {
        return (
            <div role="alert" className="p-6">
                No fue posible cargar los roles. Comprueba que tu sesión tenga permisos administrativos.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <HeaderSection
                title="Gestión de Roles y Permisos"
                description="Crea y administra roles personalizados, asigna permisos específicos y vincúlalos a los usuarios de tu organización para controlar el acceso a cada módulo del sistema."
                buttonText="Nuevo rol"
                buttonIcon={<Add fontSize="small" />}
                onButtonClick={() => setOpenCreateModal(true)}
            />
            <DataTable
                isLoading={isLoading}
                labelLoading="cargando items..."
                headerLabel={headers}
                data={roles?.data ?? []}
                meta={roles?.meta}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
            />
            <CrearRolesModal
                isOpen={openCreateModal}
                onClose={() => setOpenCreateModal(false)}
            />

            <EditRoleModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                rol={editingRole}
            />
        </div>
    );
};

export default RolesPage;
