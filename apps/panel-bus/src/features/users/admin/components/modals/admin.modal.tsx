import { useTheme } from "@mui/material";
import { AlertCircle, Check, Mail, Pencil, Shield, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useUpdateAdmin } from "../../hooks/useAdmin";
import type { AdminUser } from "../../types/admin.type";
import ConfirmModal from "../../../../../ui/alerts/confirm.alert.component";
import type { SnackbarState } from "../../../../../components/types/SnackbarState";

interface AdminUserModalProps {
    open: boolean;
    onClose: () => void;
    user: AdminUser | null;
    canEdit: boolean;
    setSnackbar?: React.Dispatch<React.SetStateAction<SnackbarState>>;
}

export function AdminUserModal({
    open,
    onClose,
    user,
    canEdit,
    setSnackbar,
}: AdminUserModalProps) {
    const theme = useTheme();
    const { mutate: updateAdmin, isPending } = useUpdateAdmin(setSnackbar);
    const [isEditing, setIsEditing] = useState(false);
    const [showConfirmSave, setShowConfirmSave] = useState(false);
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
    });

    useEffect(() => {
        if (user) {
            setForm({
                first_name: user.first_name ?? "",
                last_name: user.last_name ?? "",
                email: user.email ?? "",
            });
        }
    }, [user]);

    if (!open || !user) return null;
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };
    const handleUpdate = () => {
        if (!canEdit) return;
        const first_name = form.first_name.trim();
        const last_name = form.last_name.trim();
        const email = form.email.trim();
        if (!first_name || !last_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setSnackbar?.({ open: true, message: "Revisa el nombre, apellido y correo electrónico", severity: "error" });
            return;
        }
        updateAdmin({ id: user.id, data: { first_name, last_name, email } }, {
            onSuccess: () => { setIsEditing(false); onClose(); },
        });
    };
    const handleCancelEdit = () => {
        setForm({
            first_name: user.first_name ?? "",
            last_name: user.last_name ?? "",
            email: user.email ?? "",
        });
        setIsEditing(false);
    };

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                onClick={onClose}
            >
                <div
                    className="w-full max-w-2xl rounded-xl overflow-hidden max-h-[90vh] flex flex-col"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* HEADER */}
                    <div
                        className="flex items-center justify-between px-5 py-4 shrink-0"
                        style={{
                            borderBottom: `1px solid ${theme.palette.divider}`,
                            backgroundColor: theme.palette.action.hover,
                        }}
                    >
                        <h2 className="text-base font-semibold">
                            {isEditing ? "Editar Usuario" : "Detalles del Usuario"}
                        </h2>

                        <div className="flex gap-2">
                            {canEdit && !isEditing && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="p-1.5 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.primary.main,
                                        color: "#fff",
                                    }}
                                >
                                    <Pencil size={16} />
                                </button>
                            )}

                            <button
                                onClick={() => { setIsEditing(false); onClose(); }}
                                className="p-1.5 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.action.selected,
                                    color: theme.palette.text.secondary,
                                }}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* BODY */}
                    <div className="p-5 space-y-5 overflow-y-auto">
                        {/* AVATAR + INFO PRINCIPAL */}
                        <div className="flex items-start gap-4">
                            <div className="relative shrink-0">
                                <div
                                    className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center font-semibold text-lg shrink-0"
                                    style={{
                                        backgroundColor:
                                            theme.palette.primary.main + "20",
                                        color: theme.palette.primary.main,
                                    }}
                                >
                                    {user.avatar ? (
                                        <img
                                            src={user.avatar}
                                            alt={user.first_name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        user.first_name?.charAt(0).toUpperCase()
                                    )}
                                </div>

                            </div>

                            <div className="min-w-0 flex-1 space-y-3">
                                {/* NOMBRE - Mejor orden en edición */}
                                <div className="space-y-1.5">
                                    <label
                                        className="text-xs font-medium uppercase tracking-wide"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Nombre completo
                                    </label>
                                    {isEditing ? (
                                        <div className="flex gap-2">
                                            <div className="flex-1">
                                                <input
                                                    name="first_name"
                                                    value={form.first_name}
                                                    onChange={handleChange}
                                                    placeholder="Nombre"
                                                    className="w-full text-sm px-3 py-1.5 rounded border"
                                                    style={{
                                                        borderColor: theme.palette.divider,
                                                        backgroundColor: theme.palette.background.default,
                                                        color: theme.palette.text.primary,
                                                    }}
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    name="last_name"
                                                    value={form.last_name}
                                                    onChange={handleChange}
                                                    placeholder="Apellido"
                                                    className="w-full text-sm px-3 py-1.5 rounded border"
                                                    style={{
                                                        borderColor: theme.palette.divider,
                                                        backgroundColor: theme.palette.background.default,
                                                        color: theme.palette.text.primary,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="font-medium text-base">
                                            {user.first_name} {user.last_name}
                                        </div>
                                    )}
                                </div>

                                {/* EMAIL - Mejor orden en edición */}
                                <div className="space-y-1.5">
                                    <label
                                        className="text-xs font-medium uppercase tracking-wide"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Correo electrónico
                                    </label>
                                    {isEditing ? (
                                        <div className="flex items-center gap-2">
                                            <Mail size={16} style={{ color: theme.palette.text.secondary }} />
                                            <input
                                                name="email"
                                                value={form.email}
                                                onChange={handleChange}
                                                placeholder="Correo electrónico"
                                                className="flex-1 text-sm px-3 py-1.5 rounded border"
                                                style={{
                                                    borderColor: theme.palette.divider,
                                                    backgroundColor: theme.palette.background.default,
                                                    color: theme.palette.text.primary,
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-sm">
                                            <Mail size={16} style={{ color: theme.palette.text.secondary }} />
                                            <span>{user.email}</span>
                                        </div>
                                    )}
                                </div>

                                {/* ESTADO + AVATAR EDIT - Mejor organización */}
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <span
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium"
                                        style={{
                                            backgroundColor: user.isActive
                                                ? theme.palette.success.main + "20"
                                                : theme.palette.error.main + "20",
                                            color: user.isActive
                                                ? theme.palette.success.main
                                                : theme.palette.error.main,
                                        }}
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full"
                                            style={{ backgroundColor: user.isActive ? theme.palette.success.main : theme.palette.error.main }}
                                        />
                                        {user.isActive ? "Activo" : "Inactivo"}
                                    </span>

                                </div>
                            </div>
                        </div>

                        {/* INFORMACIÓN BÁSICA */}
                        <div
                            className="rounded-lg p-4"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <div
                                className="flex items-center gap-1.5 text-sm font-semibold mb-3"
                                style={{ color: theme.palette.text.primary }}
                            >
                                <Shield size={14} />
                                Información Básica
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <div
                                        className="text-xs uppercase tracking-wide mb-0.5"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Rol
                                    </div>
                                    <div
                                        className="text-sm font-medium"
                                        style={{ color: theme.palette.text.primary }}
                                    >
                                        {user.role}
                                    </div>
                                </div>

                                <div>
                                    <div
                                        className="text-xs uppercase tracking-wide mb-0.5"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Última conexión
                                    </div>
                                    <div
                                        className="text-sm font-medium"
                                        style={{ color: theme.palette.text.primary }}
                                    >
                                        {new Date(user.lastConnection).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* INDICADOR DE EDICIÓN */}
                        {isEditing && (
                            <div
                                className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.warning.main + "15",
                                    color: theme.palette.warning.main,
                                    border: `1px solid ${theme.palette.warning.main}30`,
                                }}
                            >
                                <AlertCircle size={14} />
                                <span>Estás editando la información del usuario</span>
                            </div>
                        )}
                    </div>

                    {/* FOOTER */}
                    <div
                        className="flex justify-end gap-2 px-5 py-4 shrink-0"
                        style={{
                            borderTop: `1px solid ${theme.palette.divider}`,
                            backgroundColor: theme.palette.action.hover,
                        }}
                    >
                        <button
                            onClick={() => { setIsEditing(false); onClose(); }}
                            className="px-4 py-2 rounded-lg text-sm font-medium"
                            style={{
                                backgroundColor: theme.palette.action.selected,
                                color: theme.palette.text.secondary,
                            }}
                        >
                            Cerrar
                        </button>

                        {isEditing && (
                            <>
                                <button
                                    onClick={handleCancelEdit}
                                    className="px-4 py-2 rounded-lg text-sm font-medium"
                                    style={{
                                        backgroundColor: theme.palette.error.main + "15",
                                        color: theme.palette.error.main,
                                    }}
                                >
                                    <X size={16} className="inline mr-1" />
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => setShowConfirmSave(true)}
                                    disabled={isPending}
                                    className="px-4 py-2 rounded-lg text-sm font-medium"
                                    style={{
                                        backgroundColor: theme.palette.primary.main,
                                        color: "#fff",
                                        opacity: isPending ? 0.6 : 1,
                                    }}
                                >
                                    <Check size={16} className="inline mr-1" />
                                    {isPending ? "Guardando..." : "Guardar"}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <ConfirmModal
                open={showConfirmSave}
                icon={<Check size={48} className="mx-auto mb-4 text-green-500" />}
                title="Confirmar cambios"
                description="Se guardarán los cambios del usuario."
                confirmText={isPending ? "Guardando..." : "Confirmar"}
                cancelText="Cancelar"
                loading={isPending}
                confirmColor={theme.palette.primary.main}
                onClose={() => setShowConfirmSave(false)}
                onConfirm={() => {
                    handleUpdate();
                    setShowConfirmSave(false);
                }}
            />
        </>
    );
}