import { useEffect, useState } from "react";
import type { User } from "../types/uset.type";
import type { SnackbarState } from "../../../../components/types/SnackbarState";

export const useUsersLogic = (users: User[] = []) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);

  const [isEditingAvatar, setIsEditingAvatar] = useState<boolean>(false);
  const [localUsers, setLocalUsers] = useState<User[]>([]);
  useEffect(() => {
    if (users.length) setLocalUsers(users);
  }, [users]);

  const filteredUsers = localUsers.filter((user) => {
    const name = user.name || "";
    const email = user.email || "";

    const matchesSearch =
      name.toLowerCase().includes(searchText.toLowerCase()) ||
      email.toLowerCase().includes(searchText.toLowerCase());

    const matchesRole = roleFilter ? user.role === roleFilter : true;
    const matchesStatus = statusFilter ? user.status === statusFilter : true;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };
  const handleEditUser = (indexId: number) => {
    console.log("Editar usuario", indexId);
    setSnackbar({
      open: true,
      message: "Modo edición activado",
      severity: "info",
    });
  };
  const handleDeleteUser = (indexId: number) => {
    if (window.confirm("¿Estás seguro de eliminar este usuario?")) {
      setLocalUsers(localUsers.filter((user) => user.indexId !== indexId));
      setSnackbar({
        open: true,
        message: "Usuario eliminado correctamente",
        severity: "success",
      });
    }
  };
  const handleBulkDelete = () => {
    if (selectedUsers.length === 0) return;
    if (
      window.confirm(
        `¿Eliminar ${selectedUsers.length} usuarios seleccionados?`
      )
    ) {
      setLocalUsers(
        localUsers.filter((user) => !selectedUsers.includes(user.indexId))
      );
      setSelectedUsers([]);
      setSnackbar({
        open: true,
        message: "Usuarios eliminados correctamente",
        severity: "success",
      });
    }
  };
  const handleBulkStatusChange = (newStatus: string): void => {
    if (selectedUsers.length === 0) return;
    setLocalUsers((prev: any) =>
      prev.map((user: User) =>
        selectedUsers.includes(user.indexId)
          ? { ...user, status: newStatus }
          : user
      )
    );
    setSelectedUsers([]);
    setSnackbar({
      open: true,
      message: "Estados actualizados correctamente",
      severity: "success",
    });
  };
  const handleExportData = () => {
    // Lógica para exportar datos
    setSnackbar({
      open: true,
      message: "Datos exportados correctamente",
      severity: "info",
    });
  };
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
    setIsEditingAvatar(false);
  };
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0] && selectedUser) {
      const newAvatar = URL.createObjectURL(event.target.files[0]);
      setLocalUsers(
        localUsers.map((user) =>
          user.indexId === selectedUser.indexId
            ? { ...user, avatar: newAvatar }
            : user
        )
      );
      setSelectedUser({ ...selectedUser, avatar: newAvatar });
      setIsEditingAvatar(false);
      setSnackbar({
        open: true,
        message: "Avatar actualizado",
        severity: "success",
      });
    }
  };
  return {
    // states
    localUsers,
    filteredUsers,
    selectedUser,
    openDialog,
    isEditingAvatar,
    searchText,
    roleFilter,
    statusFilter,
    selectedUsers,
    snackbar,

    // setters
    setSearchText,
    setRoleFilter,
    setStatusFilter,
    setSelectedUsers,
    setIsEditingAvatar,
    setSnackbar,

    // handlers
    handleViewDetails,
    handleEditUser,
    handleDeleteUser,
    handleBulkDelete,
    handleBulkStatusChange,
    handleExportData,
    handleCloseDialog,
    handleAvatarChange,
  };
};
