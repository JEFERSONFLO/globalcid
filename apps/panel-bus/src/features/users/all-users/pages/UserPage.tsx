import { Plus } from "lucide-react";
import { useState } from "react";
import { CustomUserDialog } from "../../../../ui/CustomUserDialog";
import { HeaderSection } from "../../../../ui/HeaderSection";
import { SnackbarUI } from "../../../../ui/Snack/Snackbar";
import { UserFiltersPanel } from "../../../../ui/UserFiltersPanel";
import { Button } from "../../../../ui/buttons/Buttons";

import { UsersTable } from "../components/table/DataGrid";
import { UserDialogDetails } from "../components/UserDialogDetails";
import { useAllUsers } from "../hooks/useAllUsers";
import { useUsersLogic } from "../hooks/useUsersLogic";
import { StatsCards } from "../components/cards/UserCards";

export default function UsersPage() {
    const { data: users = [], isLoading } = useAllUsers();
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
        setSelectedUsers,
        setIsEditingAvatar,
        setSnackbar,

        handleViewDetails,
        handleEditUser,
        handleDeleteUser,
        handleBulkDelete,
        handleBulkStatusChange,
        handleExportData,
        handleCloseDialog,
        handleAvatarChange,
    } = useUsersLogic(users);
    const [viewMode, setViewMode] = useState<"table" | "card">("table");
    return (
        <div className="space-y-6">
            {/*  <StatsCards
                users={users}
            />
 */}
            {!isLoading && users.length > 0 && (
                <StatsCards users={users} />
            )}
            <HeaderSection
                title="Gestión de Usuarios"
                actions={
                    <Button variant="default" leftIcon={<Plus className="h-4 w-4" />}>
                        Crear Nuevo Usuario
                    </Button>
                }
            />
            {/* Controles de filtrado y búsqueda */}
            <UserFiltersPanel
                searchText={searchText}
                setSearchText={setSearchText}
                roleFilter={roleFilter}
                setRoleFilter={setRoleFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                viewMode={viewMode}
                setViewMode={setViewMode}
                handleExportData={handleExportData}
                selectedItems={selectedUsers}
                handleBulkDelete={handleBulkDelete}
                handleBulkStatusChange={handleBulkStatusChange}
                roleOptions={[
                    { label: "Usuarios", value: "comum" },
                    { label: "Visitante", value: "visitante" },
                ]}
                statusOptions={[
                    { label: "Activo", value: "Active" },
                    { label: "Inactivo", value: "Suspended" },
                    { label: "Pendiente", value: "PENDING" },
                ]}
                showViewToggle={true}
                showExport={true}
                showBulkActions={true}
            />

            {/* Contenido principal */}
            {isLoading ? (
                <div className="flex flex-col gap-2" aria-label="Cargando usuarios" aria-busy="true">
                    {Array.from({ length: 5 }, (_, index) => (
                        <div
                            key={index}
                            className="h-[73px] animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700"
                            aria-hidden="true"
                        />
                    ))}
                </div>
            ) : (
                <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="w-full">
                        <UsersTable
                            users={filteredUsers}
                            onView={handleViewDetails}
                            onEdit={handleEditUser}
                            onDelete={handleDeleteUser}
                            viewMode={viewMode}
                            selectedUsers={selectedUsers}
                            onSelectUsers={setSelectedUsers}
                        />
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Mostrando {filteredUsers.length} de {users.length} usuarios
                        </p>
                    </div>
                </section>
            )}
            {/* Diálogo de detalles del usuario */}
            <CustomUserDialog
                open={openDialog}
                onClose={handleCloseDialog}
                title="Detalles del Usuario"
                user={selectedUser!}
                isEditingAvatar={isEditingAvatar}
                onToggleEditAvatar={() => setIsEditingAvatar(!isEditingAvatar)}
                onAvatarChange={handleAvatarChange}
                onEditClick={(id) => handleEditUser(id)}
            >
                {selectedUser && <UserDialogDetails user={selectedUser} />}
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
