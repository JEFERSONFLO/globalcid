import { Avatar, Box, Chip, IconButton, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { CustomUserDialog } from "../../../../ui/CustomUserDialog";
import { HeaderSection } from "../../../../ui/HeaderSection";
import { SnackbarUI } from "../../../../ui/Snack/Snackbar";

import { ViewIcon } from "lucide-react";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";
import { useAllUsers } from "../hooks/useUsers";
import { useUsersLogic } from "../hooks/useUsersLogic";
import type { User } from "../types/uset.type";
import { FilterPanel } from "../../../../ui/filter/FilterTable";


export default function UsersPage() {
  const { data: users = [], isPending } = useAllUsers();
  const {
    filteredUsers,
    selectedUser,
    openDialog,
    isEditingAvatar,
    searchText,
    roleFilter,
    statusFilter,
    selectedUsers,
    snackbar,

    setSearchText,
    setRoleFilter,
    setStatusFilter,
    setIsEditingAvatar,
    setSnackbar,

    handleViewDetails,
    handleEditUser,
    handleDeleteUser,
    handleCloseDialog,
    handleAvatarChange,
    handleSuspendUser,
  } = useUsersLogic(users);
  const data = [
    {
      label: "Foto",
      key: "avatar",
      render: (value) => <Avatar src={value} />,
    },
    {
      label: "Nombre",
      key: "name",
    },
    {
      label: "Email",
      key: "email",
    },
    {
      label: "Rol",
      key: "role",
    },
    {
      label: "Estado",
      key: "status",
      render: (value) => {
        const statusMap: Record<
          string,
          { label: string; color: "success" | "warning" | "error" | "default" }
        > = {
          active: { label: "Activo", color: "success" },
          suspended: { label: "Suspendido", color: "warning" },
          deleted: { label: "Eliminado", color: "error" },
          pending: { label: "Pendiente", color: "warning" },
          inactive: { label: "Inactivo", color: "error" },
        };

        const status =
          statusMap[String(value).toLowerCase()] ?? {
            label: value || "Desconocido",
            color: "default",
          };

        return <Chip label={status.label} color={status.color} size="small" />;
      },
    },
    {
      label: "Último acceso",
      key: "lastLogin",
      render: (value) => {
        if (!value || value === "Never") {
          return "No ha iniciado sesión";
        }

        const date = new Date(value);

        if (isNaN(date.getTime())) {
          return "Fecha inválida";
        }

        return date.toLocaleString("es-ES", {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      },
    },
    {
      label: "Acciones",
      key: "id",
      render: (_, row) => (
        <IconButton onClick={() => handleViewDetails(row)}>
          <ViewIcon />
        </IconButton>
      ),
    },
  ] satisfies Array<{
    label: string;
    key: keyof User | "terminal.name";
    render?: (value: any, row: User) => ReactNode;
  }>;

  const headers: HeaderItems[] = data;
  return (
    <div className="space-y-6">
      <HeaderSection
        title="Gestión de Usuarios"
        description="Administra los usuarios del sistema, crea nuevas cuentas, edita la información, asigna roles y controla el acceso a la plataforma."
      />
      {/* Controles de filtrado y búsqueda */}
      <FilterPanel
        searchText={searchText}
        setSearchText={setSearchText}
        searchLabel="Buscar usuarios..."

        filters={[
          {
            key: "role",
            label: "Rol",
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { label: "Administrador", value: "Admin" },
              { label: "Usuario", value: "User" },
              { label: "Moderador", value: "Moderator" },
            ],
          },
          {
            key: "status",
            label: "Estado",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: "Activo", value: "Active" },
              { label: "Suspendido", value: "Suspended" },
              { label: "Pendiente", value: "Pending" },
              { label: "Eliminado", value: "Deleted" },
              { label: "Inactivo", value: "Inactive" },
            ],
          },
        ]}

        selectedItems={selectedUsers}

      />

      <DataTable
        data={filteredUsers}
        isLoading={isPending}
        headerLabel={headers}
        labelLoading="carando items..."
      />

      <CustomUserDialog
        open={openDialog}
        onClose={handleCloseDialog}
        title="Detalles del Usuario"
        user={selectedUser!}
        isEditingAvatar={isEditingAvatar}
        showEditButton={false}
        showSuspendButton={true} // Nueva prop
        showDeleteButton={true} // Nueva prop
        onToggleEditAvatar={() => setIsEditingAvatar(!isEditingAvatar)}
        onAvatarChange={handleAvatarChange}
        onEditClick={(id) => handleEditUser(id)}
        onSuspendClick={(id) => handleSuspendUser(id)} // Nueva prop
        onDeleteClick={(id) => handleDeleteUser(id)} // Nueva prop
      >
        {selectedUser && (
          <Box
            display="grid"
            gridTemplateColumns="repeat(auto-fill, minmax(300px, 1fr))"
            gap={3}
          >
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Información Básica
              </Typography>
              <Typography variant="body2">
                <strong>Último acceso:</strong>{" "}
                {new Date(selectedUser.lastLogin).toLocaleString()}
              </Typography>
              <Typography variant="body2">
                <strong>Fecha de registro:</strong>{" "}
                {new Date(selectedUser.joinDate).toLocaleDateString()}
              </Typography>
              {selectedUser.phone && (
                <Typography variant="body2">
                  <strong>Teléfono:</strong> {selectedUser.phone}
                </Typography>
              )}
            </Box>
            {selectedUser.address && (
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  Dirección
                </Typography>
                <Typography variant="body2">{selectedUser.address}</Typography>
              </Box>
            )}
            {selectedUser.bio && (
              <Box gridColumn="1 / -1">
                <Typography variant="subtitle1" gutterBottom>
                  Biografía
                </Typography>
                <Typography variant="body2">{selectedUser.bio}</Typography>
              </Box>
            )}
          </Box>
        )}
      </CustomUserDialog>
      {/* Notificaciones */}
      <SnackbarUI
        open={snackbar.open}
        message={snackbar.message}
        severity="info"
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        sx={{ width: "100%" }}
      />
    </div>
  );
}
