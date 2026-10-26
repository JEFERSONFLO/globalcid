import { useTheme } from "@mui/material";
import { Loader2, X } from "lucide-react";
import { useCreateRol } from "../../hook/useRoles";

interface CrearRolesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CrearRolesModal = ({ isOpen, onClose }: CrearRolesModalProps) => {
    const theme = useTheme();
    const { mutate, isPending } = useCreateRol();
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const name = formData.get("name") as string;
        const description = formData.get("description") as string;
        mutate({ name, description }, {
            onSuccess: () => {
                onClose()
            }, onError: (err) => {
                console.error("Error al crear rol:", err);
            }
        })

    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={onClose}
        >
            <div
                className="w-full max-w-md"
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
                        Crear Nuevo Rol
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={isPending}
                        className="p-1 rounded-md hover:opacity-70 transition-opacity disabled:opacity-50"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-4">
                    <form id="roleForm" onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                className="block text-sm font-medium mb-1"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Nombre del rol <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                required
                                disabled={isPending}
                                className="block w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    border: `1px solid ${theme.palette.divider}`,
                                    color: theme.palette.text.primary,
                                }}
                                placeholder="Ej: Administrador"
                            />
                        </div>

                        <div>
                            <label
                                className="block text-sm font-medium mb-1"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Descripción
                            </label>
                            <textarea
                                name="description"
                                rows={3}
                                disabled={isPending}
                                className="block w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50 resize-none"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    border: `1px solid ${theme.palette.divider}`,
                                    color: theme.palette.text.primary,
                                }}
                                placeholder="Describe el propósito de este rol"
                            />
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div
                    className="flex items-center justify-end gap-3 px-6 py-4 border-t"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <button
                        onClick={onClose}
                        disabled={isPending}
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
                        form="roleForm"
                        disabled={isPending}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                        }}
                    >
                        {isPending && <Loader2 size={16} className="animate-spin" />}
                        Crear
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CrearRolesModal;
