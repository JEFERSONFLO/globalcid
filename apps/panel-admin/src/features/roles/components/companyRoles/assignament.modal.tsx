import {
    Button,
    Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Tooltip,
} from "@mui/material";
import { Building, Check, Key, Lock, Shield, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useAssignmentPermissions, usePermissionCompanies, useRemovePermissions, useRoleCompaniesById } from "../../hooks/useRole.Companies";
import type { AssignmentPermissionsDTO } from "../../interface/assignament.permission.interface";

interface AssignamentPermissionByComapniesProps {
    showDialog: boolean;
    setShowDialog: (param: boolean) => void;
    setSelectedRoleId: (param: null) => void;
    selectedRoleId: string;
    theme: any;
    getCompanyColor: (param: string) => string;
    getModuleIcon: (module: string) => void;
    getModuleFromKey: (key: string) => string;
    getPermissionColor: (module: string) => string;

    setNotification: any;
}

const AssignamentPermissionByComapnies = ({
    showDialog,
    setShowDialog,
    setSelectedRoleId,
    selectedRoleId,
    theme,
    getCompanyColor,
    getModuleFromKey,
    getPermissionColor,
    setNotification
}: AssignamentPermissionByComapniesProps) => {
    const {
        data: roleByIdData,
        isLoading: isLoadingRoleById,
    } = useRoleCompaniesById(selectedRoleId || "");

    const {
        data: permissionsData = [],
        isLoading: isLoadingPermissions
    } = usePermissionCompanies();

    const assignmentMutation = useAssignmentPermissions();
    const removeMutation = useRemovePermissions();
    const [tempSelectedPermissions, setTempSelectedPermissions] = useState<string[]>([]);
    const modules = Array.from(
        new Set(permissionsData.map((p: any) => getModuleFromKey(p.key)))
    );
    useEffect(() => {
        if (roleByIdData?.permissions) {
            const rolePermissionIds = roleByIdData.permissions.map((p: any) => p.permission?.id || p.id);
            setTempSelectedPermissions(rolePermissionIds);
        }
    }, [roleByIdData]);

    const handleTempPermissionToggle = (permissionId: string) => {
        setTempSelectedPermissions(prev => {
            if (prev.includes(permissionId)) {
                return prev.filter(id => id !== permissionId);
            } else {
                return [...prev, permissionId];
            }
        });
    };
    const handleToggleAllModulePermissionsTemp = (module: string) => {
        const modulePermissions = permissionsData.filter(
            (p: any) => getModuleFromKey(p.key) === module
        );
        const modulePermissionIds = modulePermissions.map((p: any) => p.id);

        const allSelected = modulePermissionIds.every(id =>
            tempSelectedPermissions.includes(id)
        );

        setTempSelectedPermissions(prev => {
            if (allSelected) {
                // Deseleccionar todos los permisos del módulo
                return prev.filter(id => !modulePermissionIds.includes(id));
            } else {
                // Agregar los permisos que no están seleccionados
                const newPermissions = [...prev];
                modulePermissionIds.forEach(id => {
                    if (!newPermissions.includes(id)) {
                        newPermissions.push(id);
                    }
                });
                return newPermissions;
            }
        });
    };
    React.useEffect(() => {
        if (selectedRoleId && roleByIdData) {
            setShowDialog(true);
        }
    }, [roleByIdData, selectedRoleId]);


    const handleAssignPermissions = () => {
        if (!roleByIdData) return;

        // Obtener los permisos originales del rol
        const originalPermissions = roleByIdData.permissions?.map((p: any) => p.permission?.id || p.id) || [];

        // Determinar qué permisos se deben agregar y cuáles eliminar
        const permissionsToAdd = tempSelectedPermissions.filter(
            id => !originalPermissions.includes(id)
        );

        const permissionsToRemove = originalPermissions.filter(
            id => !tempSelectedPermissions.includes(id)
        );

        // Si hay permisos para agregar, usar assignmentMutation
        if (permissionsToAdd.length > 0) {
            const assignmentData: AssignmentPermissionsDTO = {
                roleId: roleByIdData.id,
                permissionIds: permissionsToAdd,
            };

            assignmentMutation.mutate(assignmentData, {
                onSuccess: () => {
                    // Si también hay permisos para eliminar, ejecutar removeMutation después
                    if (permissionsToRemove.length > 0) {
                        const removeData: AssignmentPermissionsDTO = {
                            roleId: roleByIdData.id,
                            permissionIds: permissionsToRemove,
                        };

                        removeMutation.mutate(removeData, {
                            onSuccess: () => {
                                handleSuccess();
                            },
                            onError: (error: any) => {
                                handleError(error, "eliminar");
                            },
                        });
                    } else {
                        handleSuccess();
                    }
                },
                onError: (error: any) => {
                    handleError(error, "asignar");
                },
            });
        }
        // Si solo hay permisos para eliminar
        else if (permissionsToRemove.length > 0) {
            const removeData: AssignmentPermissionsDTO = {
                roleId: roleByIdData.id,
                permissionIds: permissionsToRemove,
            };

            removeMutation.mutate(removeData, {
                onSuccess: () => {
                    handleSuccess();
                },
                onError: (error: any) => {
                    handleError(error, "eliminar");
                },
            });
        }
        // Si no hay cambios
        else {
            setNotification({
                open: true,
                message: "No se realizaron cambios en los permisos",
                severity: "info",
            });
            setShowDialog(false);
            setSelectedRoleId(null);
        }
    };

    // Función auxiliar para manejar éxito
    const handleSuccess = () => {
        setNotification({
            open: true,
            message: "Permisos actualizados correctamente",
            severity: "success",
        });
        setShowDialog(false);
        setSelectedRoleId(null);
    };

    // Función auxiliar para manejar errores
    const handleError = (error: any, operation: string) => {
        setNotification({
            open: true,
            message: `Error al ${operation} permisos: ${error.message}`,
            severity: "error",
        });
        console.error(`Error ${operation} permissions:`, error);
    };

    // Función para manejar el cierre del modal
    const handleCloseDialog = () => {
       
        if (roleByIdData?.permissions) {
            const rolePermissionIds = roleByIdData.permissions.map((p: any) => p.permission?.id || p.id);
            setTempSelectedPermissions(rolePermissionIds);
        }
        setShowDialog(false);
        setSelectedRoleId(null);
    };

    const hasChanges = () => {
        if (!roleByIdData?.permissions) return false;

        const originalPermissions = roleByIdData.permissions.map((p: any) => p.permission?.id || p.id);
        const tempPermissions = tempSelectedPermissions;

        // Comparar arrays sin importar el orden
        const sortedOriginal = [...originalPermissions].sort();
        const sortedTemp = [...tempPermissions].sort();

        return JSON.stringify(sortedOriginal) !== JSON.stringify(sortedTemp);
    };

    return (
        <Dialog
            open={showDialog}
            onClose={handleCloseDialog}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Key size={24} />
                    Asignar Permisos al Rol
                </div>
            </DialogTitle>
            <DialogContent dividers>
                {isLoadingRoleById || isLoadingPermissions ? (
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            minHeight: "200px",
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : roleByIdData ? (
                    <div style={{ display: "grid", gap: "24px", paddingTop: "8px" }}>
                        {/* Información del rol */}
                        <div
                            style={{
                                background: theme.palette.background.default,
                                padding: "16px",
                                borderRadius: "8px",
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    marginBottom: "8px",
                                }}
                            >
                                <div
                                    style={{
                                        width: "40px",
                                        height: "40px",
                                        borderRadius: "8px",
                                        background: getCompanyColor(roleByIdData.company?.id!) + "20",
                                        color: getCompanyColor(roleByIdData.company?.id!)!,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <Building size={20} />
                                </div>
                                <div>
                                    <div
                                        style={{
                                            fontWeight: "600",
                                            color: theme.palette.text.primary,
                                            fontSize: "16px",
                                        }}
                                    >
                                        {roleByIdData.name}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "14px",
                                            color: theme.palette.text.secondary,
                                        }}
                                    >
                                        {roleByIdData.company?.name} •{" "}
                                        {roleByIdData.isSystem
                                            ? "Sistema"
                                            : roleByIdData.isSystem
                                                ? "Global"
                                                : "Compañía"}
                                    </div>
                                </div>
                            </div>
                            <div
                                style={{
                                    fontSize: "14px",
                                    color: theme.palette.text.secondary,
                                    marginTop: "8px",
                                }}
                            >
                                {roleByIdData.name}
                            </div>
                        </div>

                        {/* Contador de permisos seleccionados */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "12px 16px",
                                background: theme.palette.primary.light + "10",
                                borderRadius: "8px",
                                border: `1px solid ${theme.palette.primary.light}20`,
                            }}
                        >
                            <div
                                style={{ display: "flex", alignItems: "center", gap: "8px" }}
                            >
                                <Key size={18} color={theme.palette.primary.main} />
                                <span
                                    style={{
                                        fontWeight: "500",
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    Permisos seleccionados
                                </span>
                            </div>
                            <div
                                style={{
                                    background: theme.palette.primary.main,
                                    color: theme.palette.primary.contrastText,
                                    padding: "4px 12px",
                                    borderRadius: "16px",
                                    fontWeight: "600",
                                    fontSize: "14px",
                                }}
                            >
                                {tempSelectedPermissions.length} / {permissionsData.length}
                            </div>
                        </div>

                        {/* Sección de permisos */}
                        <div>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    margin: "24px 0",
                                    color: theme.palette.text.primary,
                                }}
                            >
                                <div
                                    style={{
                                        flex: 1,
                                        height: "1px",
                                        background: theme.palette.divider,
                                    }}
                                ></div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        padding: "0 16px",
                                    }}
                                >
                                    <Shield size={18} />
                                    <span style={{ fontWeight: "500" }}>
                                        Permisos Disponibles
                                    </span>
                                </div>
                                <div
                                    style={{
                                        flex: 1,
                                        height: "1px",
                                        background: theme.palette.divider,
                                    }}
                                ></div>
                            </div>

                            {modules.map((module) => {
                                const modulePermissions = permissionsData.filter(
                                    (p: any) => getModuleFromKey(p.key) === module
                                );

                                if (modulePermissions.length === 0) return null;

                                const selectedInModule = modulePermissions.filter((p: any) =>
                                    tempSelectedPermissions.includes(p.id)
                                ).length;

                                const isModuleSelected = selectedInModule === modulePermissions.length;

                                return (
                                    <div key={module!} style={{ marginBottom: "24px" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                marginBottom: "12px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "8px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: "32px",
                                                        height: "32px",
                                                        borderRadius: "8px",
                                                        background: getPermissionColor(module!) + "20",
                                                        color: getPermissionColor(module!)!,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                    }}
                                                >
                                                    {/* <ModuleIcon size={16} /> */}
                                                </div>
                                                <div>
                                                    <h3
                                                        style={{
                                                            margin: 0,
                                                            color: getPermissionColor(module!)!,
                                                            fontSize: "15px",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        {module!}
                                                    </h3>
                                                    <div
                                                        style={{
                                                            fontSize: "12px",
                                                            color: theme.palette.text.secondary,
                                                        }}
                                                    >
                                                        {selectedInModule} de {modulePermissions.length}{" "}
                                                        seleccionados
                                                    </div>
                                                </div>
                                            </div>
                                            {modulePermissions.length > 0 && (
                                                <Tooltip
                                                    title={`Seleccionar todos los permisos de ${module}`}
                                                >
                                                    <Button
                                                        size="small"
                                                        onClick={() => {
                                                            if (!roleByIdData.isSystem) {
                                                                handleToggleAllModulePermissionsTemp(module!);
                                                            }
                                                        }}
                                                        disabled={roleByIdData.isSystem}
                                                        sx={{
                                                            fontSize: "12px",
                                                            textTransform: "none",
                                                        }}
                                                    >
                                                        {isModuleSelected
                                                            ? "Deseleccionar todos"
                                                            : "Seleccionar todos"}
                                                    </Button>
                                                </Tooltip>
                                            )}
                                        </div>
                                        <div
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns:
                                                    "repeat(auto-fill, minmax(300px, 1fr))",
                                                gap: "12px",
                                            }}
                                        >
                                            {modulePermissions.map((permission: any) => (
                                                <div
                                                    key={permission.id}
                                                    style={{
                                                        padding: "12px",
                                                        border: `1px solid ${tempSelectedPermissions.includes(permission.id)
                                                            ? getPermissionColor(module!)
                                                            : theme.palette.divider
                                                            }`,
                                                        borderRadius: "8px",
                                                        cursor: roleByIdData.isSystem
                                                            ? "not-allowed"
                                                            : "pointer",
                                                        transition: "all 0.2s",
                                                        background: theme.palette.background.paper,
                                                        display: "flex",
                                                        alignItems: "flex-start",
                                                        gap: "12px",
                                                        opacity: roleByIdData.isSystem ? 0.6 : 1,
                                                    }}
                                                    onClick={() => {
                                                        if (!roleByIdData.isSystem) {
                                                            handleTempPermissionToggle(permission.id);
                                                        }
                                                    }}
                                                >
                                                    <Checkbox
                                                        checked={tempSelectedPermissions.includes(
                                                            permission.id
                                                        )}
                                                        size="small"
                                                        onChange={() => {
                                                            if (!roleByIdData.isSystem) {
                                                                handleTempPermissionToggle(permission.id);
                                                            }
                                                        }}
                                                        style={{ padding: 0, marginTop: "2px" }}
                                                        disabled={roleByIdData.isSystem}
                                                    />
                                                    <div style={{ flex: 1 }}>
                                                        <div
                                                            style={{
                                                                fontWeight: "500",
                                                                color: theme.palette.text.primary,
                                                                fontSize: "14px",
                                                                marginBottom: "4px",
                                                            }}
                                                        >
                                                            {permission.key.split(".").pop() ||
                                                                permission.key}
                                                        </div>
                                                        <div
                                                            style={{
                                                                color: theme.palette.text.secondary,
                                                                fontSize: "12px",
                                                            }}
                                                        >
                                                            {permission.description || `Permiso de ${module!.toLowerCase()}`}
                                                            {roleByIdData.isSystem && (
                                                                <div
                                                                    style={{
                                                                        color: theme.palette.error.main,
                                                                        fontSize: "11px",
                                                                        marginTop: "2px",
                                                                    }}
                                                                >
                                                                    (No editable en roles del sistema)
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : null}
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={handleCloseDialog}
                    startIcon={<X size={18} />}
                    color="inherit"
                >
                    Cancelar
                </Button>
                {!roleByIdData?.isSystem ? (
                    <Button
                        onClick={handleAssignPermissions}
                        variant="contained"
                        startIcon={
                            assignmentMutation.isPending || removeMutation.isPending ? (
                                <CircularProgress size={18} />
                            ) : (
                                <Check size={18} />
                            )
                        }
                        disabled={
                            !roleByIdData ||
                            assignmentMutation.isPending ||
                            removeMutation.isPending ||
                            (isLoadingRoleById || isLoadingPermissions) ||
                            !hasChanges()
                        }
                        sx={{
                            bgcolor: theme.palette.success.main,
                            "&:hover": {
                                bgcolor: theme.palette.success.dark,
                            },
                        }}
                    >
                        {assignmentMutation.isPending || removeMutation.isPending ? "Guardando..." : "Guardar Permisos"}
                    </Button>
                ) : (
                    <Tooltip title="Los roles del sistema no se pueden modificar">
                        <span>
                            <Button
                                variant="contained"
                                startIcon={<Lock size={18} />}
                                disabled
                                style={{
                                    backgroundColor: theme.palette.error.main + "20",
                                    color: theme.palette.error.main,
                                    cursor: "not-allowed",
                                }}
                            >
                                No editable
                            </Button>
                        </span>
                    </Tooltip>
                )}
            </DialogActions>
        </Dialog>
    );
};
export default AssignamentPermissionByComapnies;