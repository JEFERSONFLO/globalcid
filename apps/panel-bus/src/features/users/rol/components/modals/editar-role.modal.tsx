import { useTheme } from "@mui/material";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAssignRolePermission, usePermissions } from "../../hook/useRoles";
import type { Roles } from "../../interface/roles.interface";

interface EditRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  rol: Roles | null;
}

const EditRoleModal = ({ isOpen, onClose, rol }: EditRoleModalProps) => {
  const theme = useTheme();
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  // Guardamos el estado original para poder calcular el diff al enviar
  const [originalPermissions, setOriginalPermissions] = useState<string[]>([]);

  const { data: permissionsData, isLoading: isLoadingPermissions, isError: isErrorPermissions } =
    usePermissions(isOpen);
  const { mutate: assignPermissions, isPending: isSubmitting } =
    useAssignRolePermission();

  // Cargar permisos del rol cuando se abre el modal
  useEffect(() => {
    if (rol) {
      const permissionIds = rol.permissions.map((p) => p.permission.id);
      setSelectedPermissions(permissionIds);
      setOriginalPermissions(permissionIds);
    }
  }, [rol]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!rol?.id) return;

    // La API funciona como TOGGLE: si le mandas un permiso que el rol ya
    // tenía, se lo quita; si le mandas uno que no tenía, se lo asigna.
    // Por eso NO se puede mandar `selectedPermissions` completo, ya que
    // eso alternaría también los permisos que el usuario nunca tocó.
    // Solo se envía la diferencia entre el estado original y el actual.
    const added = selectedPermissions.filter(
      (id) => !originalPermissions.includes(id),
    );
    const removed = originalPermissions.filter(
      (id) => !selectedPermissions.includes(id),
    );
    const changedPermissionIds = [...added, ...removed];

    // Si no hubo cambios, no hace falta llamar a la API
    if (changedPermissionIds.length === 0) {
      onClose();
      return;
    }

    assignPermissions(
      {
        roleId: rol.id,
        permissionIds: changedPermissionIds,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (error) => {
          console.error("Error al asignar permisos:", error);
        },
      },
    );
  };

  if (!isOpen) return null;

  const permissions = permissionsData?.data ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: theme.palette.background.paper,
          borderRadius: "12px",
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: theme.palette.divider }}
        >
          <h2
            className="text-xl font-semibold"
            style={{ color: theme.palette.text.primary }}
          >
            Asignar Permisos: {rol?.name}
          </h2>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-md hover:opacity-70 transition-opacity disabled:opacity-50"
            style={{ color: theme.palette.text.secondary }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div
          className="px-6 py-4 overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 140px)" }}
        >
          <form id="editRoleForm" onSubmit={handleSubmit} className="space-y-4">
            {/* Información del rol (solo lectura) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  className="block text-sm font-medium mb-1"
                  style={{ color: theme.palette.text.secondary }}
                >
                  Nombre del rol
                </label>
                <div
                  className="block w-full rounded-lg p-2.5 text-sm"
                  style={{
                    backgroundColor: theme.palette.action.hover,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  {rol?.name}
                </div>
              </div>
              <div>
                <label
                  className="block text-sm font-medium mb-1"
                  style={{ color: theme.palette.text.secondary }}
                >
                  Descripción
                </label>
                <div
                  className="block w-full rounded-lg p-2.5 text-sm"
                  style={{
                    backgroundColor: theme.palette.action.hover,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  {rol?.description || "Sin descripción"}
                </div>
              </div>
            </div>

            {/* Estado del rol */}
            <div className="flex items-center gap-6">
              <div>
                <span
                  className="text-sm font-medium"
                  style={{ color: theme.palette.text.secondary }}
                >
                  Estado:
                </span>
                <span
                  className={`ml-2 px-2 py-1 text-xs rounded ${rol?.isActive ? "text-green-600" : "text-red-600"
                    }`}
                  style={{
                    backgroundColor: rol?.isActive
                      ? theme.palette.success.main + "20"
                      : theme.palette.error.main + "20",
                  }}
                >
                  {rol?.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>
              <div>
                <span
                  className="text-sm font-medium"
                  style={{ color: theme.palette.text.secondary }}
                >
                  Rol de sistema:
                </span>
                <span
                  className={`ml-2 px-2 py-1 text-xs rounded ${rol?.isSystem ? "text-blue-600" : "text-gray-400"
                    }`}
                  style={{
                    backgroundColor: rol?.isSystem
                      ? theme.palette.info.main + "20"
                      : theme.palette.action.hover,
                  }}
                >
                  {rol?.isSystem ? "Sí" : "No"}
                </span>
              </div>
              {rol?.isSystem && (
                <span
                  className="text-xs"
                  style={{ color: theme.palette.text.secondary }}
                >
                  (Los roles de sistema no se pueden modificar)
                </span>
              )}
            </div>

            {/* Permisos - Lista simple sin agrupación */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  className="block text-sm font-medium"
                  style={{ color: theme.palette.text.primary }}
                >
                  Permisos
                  <span
                    className="ml-2 text-xs"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    ({permissions.length} de {permissionsData?.meta.total ?? 0} disponibles, {selectedPermissions.length} seleccionados)
                  </span>
                </label>
                {isLoadingPermissions && (
                  <Loader2
                    size={16}
                    className="animate-spin"
                    style={{ color: theme.palette.text.secondary }}
                  />
                )}
              </div>

              {isErrorPermissions && (
                <div role="alert" className="py-3 text-sm" style={{ color: theme.palette.error.main }}>
                  No se pudieron cargar todos los permisos. Cierra y vuelve a abrir esta ventana.
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-2">
                {permissions.map((perm) => {
                  const isChecked = selectedPermissions.includes(perm.id);
                  const isSystemPermission = rol?.isSystem;

                  return (
                    <label
                      key={perm.id}
                      className={`flex items-center space-x-2 p-2 rounded-lg cursor-pointer ${isSystemPermission ? "opacity-60 cursor-not-allowed" : ""
                        }`}
                      style={{
                        backgroundColor: isChecked
                          ? theme.palette.primary.main + "15"
                          : theme.palette.background.default,
                        border: `1px solid ${isChecked
                          ? theme.palette.primary.main
                          : theme.palette.divider
                          }`,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (isSystemPermission) return;
                          if (e.target.checked) {
                            setSelectedPermissions([
                              ...selectedPermissions,
                              perm.id,
                            ]);
                          } else {
                            setSelectedPermissions(
                              selectedPermissions.filter(
                                (id) => id !== perm.id,
                              ),
                            );
                          }
                        }}
                        disabled={isSubmitting || isSystemPermission}
                        className="h-4 w-4 rounded focus:ring-2 focus:ring-offset-0 disabled:opacity-50"
                        style={{
                          accentColor: theme.palette.primary.main,
                          borderColor: theme.palette.divider,
                        }}
                      />
                      <span className="text-sm flex-1 min-w-0" style={{ color: theme.palette.text.primary }}>
                        <span className="block break-words">{perm.name?.trim() || perm.key}</span>
                        <span className="block text-xs opacity-65 break-all">{perm.key}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {permissions.length === 0 && !isLoadingPermissions && !isErrorPermissions && (
                <div
                  className="text-center py-4 text-sm"
                  style={{ color: theme.palette.text.secondary }}
                >
                  No hay permisos disponibles
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-3 px-6 py-4 border-t"
          style={{ borderColor: theme.palette.divider }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              color: theme.palette.text.secondary,
              backgroundColor: theme.palette.action.hover,
            }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="editRoleForm"
            disabled={isSubmitting || isLoadingPermissions || isErrorPermissions || rol?.isSystem}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            style={{
              backgroundColor: rol?.isSystem
                ? theme.palette.action.disabledBackground
                : theme.palette.primary.main,
            }}
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {rol?.isSystem ? "No editable" : "Guardar Permisos"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditRoleModal;