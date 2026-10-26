import { useTheme } from "@mui/material";
import { useState, type ReactNode } from "react";
import type { SnackbarState } from "../../../../components/types/SnackbarState";

import { CheckCircle, Eye, XCircle } from "lucide-react";
import { HeaderSection } from "../../../../ui/HeaderSection";
import { SnackbarUI } from "../../../../ui/Snack/Snackbar";
import type { HeaderItems } from "../../../../ui/Tables/DataTable";
import DataTable from "../../../../ui/Tables/DataTable";
import { formatDateForDisplay } from "../../../../utils/formatDate";
import { FilterPanel } from "../../../../ui/filter/FilterTable";
import { AdminUserModal } from "../components/modals/admin.modal";
import { useAdmins, useDisableEnableAdmin } from "../hooks/useAdmin";
import { useMe } from "../../../../hooks/useUsersMe";
import { usePermissions } from "../../../../helpers/usePermissions";
import type { AdminUser, RolesAdmin } from "../types/admin.type";

export default function AdminPage() {
    const theme = useTheme();
    const { data: me } = useMe();
    const { permissions } = usePermissions();
    const isAdmin = me?.role?.name === "ADMIN";
    const canEditUsers = isAdmin || permissions.has("update.admin.users");
    const canChangeStatus = isAdmin || permissions.has("admin.changeStatus");
    const canManageTarget = (user: AdminUser) => isAdmin || user.role !== "ADMIN";

    const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [searchText, setSearchText] = useState<string>("");
    const [roleFilter, setRoleFilter] = useState<RolesAdmin | null>(null);
    const [statusFilter, setStatusFilter] = useState<boolean | null>(null);

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const { data: users, isLoading, isError } = useAdmins(page, limit);

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };
    const localUsers = isError ? [] : (users?.data ?? []);
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: "",
        severity: "success",
    });
    const { mutate, isPending: isUpdatingStatus } = useDisableEnableAdmin(setSnackbar);

    const filteredUsers = localUsers.filter((user) => {
        const first_name = user.first_name || "";
        const last_name = user.last_name || "";
        const email = user.email || "";

        const matchesSearch =
            first_name.toLowerCase().includes(searchText.toLowerCase()) ||
            last_name.toLowerCase().includes(searchText.toLowerCase()) ||
            email.toLowerCase().includes(searchText.toLowerCase());

        const matchesRole = roleFilter ? user.role === roleFilter : true;
        const matchesStatus =
            statusFilter !== null ? user.isActive === statusFilter : true;

        return matchesSearch && matchesRole && matchesStatus;
    });
    const handleViewDetails = (user: AdminUser) => {
        setSelectedUser(user);
        setOpenDialog(true);
    };
    const handleDeleteUser = (user: AdminUser) => {
        if (!canChangeStatus || !canManageTarget(user) || user.id === me?.id) return;
        const accion = user.isActive ? "desactivar" : "activar";
        if (window.confirm(`¿Deseas ${accion} a ${user.first_name} ${user.last_name}?`)) {
            mutate(user.id);
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedUser(null);
    };

    // Opciones para los filtros
    const roleOptions: { label: string; value: RolesAdmin }[] = [
        { label: "Admin", value: "ADMIN" },
        { label: "Subadmin", value: "SUBADMIN" },
        { label: "Colaborador", value: "COLLABORATOR" },
    ];

    const data = [
        {
            label: "avatar",
            key: "id",
            render: (_, row) => (
                <div className="">
                    <div className="font-medium">{row.code}</div>
                    <div
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        ID: {row.id}
                    </div>
                </div>
            ),
        },
        {
            label: "Nombre",
            key: "id",
            render: (_, row) => (
                <div className="">
                    <div>
                        {row.first_name} {row.last_name}
                    </div>
                </div>
            ),
        },
        {
            label: "Correo",
            key: "email",
        },
        {
            label: "Rol",
            key: "role",
        },
        {
            label: "Último acceso",
            key: "lastConnection",
            render: (_, row) => (
                <div className="">
                    <div
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {row.lastConnection && row.lastConnection !== "NA"
                            ? formatDateForDisplay(row.lastConnection)
                            : "Sin registros"}
                    </div>
                </div>
            ),
        },
        {
            label: "Acciones",
            key: "id",
            render: (_, row) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            handleViewDetails(row);
                        }}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: theme.palette.info.main + "20",
                            color: theme.palette.info.main,
                        }}
                        title="Editar"
                    >
                        <Eye size={16} />
                    </button>
                    {canChangeStatus && canManageTarget(row) && row.id !== me?.id && (
                    <button
                        onClick={() => handleDeleteUser(row)}
                        disabled={isLoading || isUpdatingStatus}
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
                    )}
                </div>
            ),
        },
    ] satisfies Array<{
        label: string;
        key: keyof AdminUser | "terminal.name";
        render?: (value: any, row: any) => ReactNode;
    }>;

    const headers: HeaderItems[] = data;

    return (
        <div className="space-y-6">
            <HeaderSection
                title="Gestión de usuarios"
                description="Consulta y administra los usuarios de tu empresa según el rol asignado."
            />

            <FilterPanel
                searchText={searchText}
                setSearchText={setSearchText}
                searchLabel="Buscar"
                filters={[
                    {
                        key: "role",
                        label: "Rol",
                        value: roleFilter,
                        onChange: (value) => setRoleFilter(value as RolesAdmin | null),
                        options: roleOptions,
                    },
                    {
                        key: "status",
                        label: "Estado",
                        value: statusFilter,
                        onChange: (value) => setStatusFilter(value as boolean | null),
                        options: [
                            { label: "Activo", value: true },
                            { label: "Inactivo", value: false },
                        ],
                    },
                ]}
                showExport={false}
            />

            {isError && (
                <p role="alert" className="rounded-lg border border-red-200 p-3 text-red-700">
                    No se pudieron cargar los usuarios. Intenta actualizar la página.
                </p>
            )}
            <DataTable
                isLoading={isLoading}
                labelLoading="carando items..."
                headerLabel={headers}
                data={filteredUsers}
                meta={users?.meta}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
            />

            <AdminUserModal
                open={openDialog}
                onClose={handleCloseDialog}
                user={selectedUser}
                canEdit={canEditUsers && (selectedUser ? canManageTarget(selectedUser) : false)}
                setSnackbar={setSnackbar}
            />

            <SnackbarUI
                open={snackbar.open}
                message={snackbar.message}
                severity={snackbar.severity}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                sx={{ width: "100%" }}
            />
        </div>
    );
}
