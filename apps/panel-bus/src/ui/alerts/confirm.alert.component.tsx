import { useTheme } from "@mui/material";
import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface ConfirmModalProps {
    open: boolean;
    icon?: ReactNode;

    title: string;
    description?: string;

    confirmText?: string;
    cancelText?: string;

    loading?: boolean;

    onConfirm: () => void;
    onClose: () => void;

    confirmColor?: string;
}

const ConfirmModal = ({
    open,
    icon,
    title,
    description,

    confirmText = "Confirmar",
    cancelText = "Cancelar",

    loading = false,

    onConfirm,
    onClose,

    confirmColor,
}: ConfirmModalProps) => {
    const theme = useTheme();

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div
                className="w-full max-w-md rounded-xl p-6"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
            >
                <div className="text-center">
                    {icon && <>{icon}</>}

                    <h2 className="text-xl font-bold mb-2">{title}</h2>

                    {description && (
                        <p
                            className="mb-6"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            {description}
                        </p>
                    )}

                    <div className="flex justify-center gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg font-medium"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                            }}
                        >
                            {cancelText}
                        </button>

                        <button
                            onClick={onConfirm}
                            disabled={loading}
                            className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50"
                            style={{
                                backgroundColor:
                                    confirmColor ?? theme.palette.primary.main,
                            }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Procesando...
                                </>
                            ) : (
                                confirmText
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;