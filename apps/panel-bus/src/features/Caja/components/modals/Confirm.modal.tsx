import { useTheme } from "@mui/material";
import {
    AlertCircle,
    Loader2
} from "lucide-react";
import { useDeleteCaja } from "../../hooks/useCaja";

interface ConfirmModalProps {
    IsActive: boolean
    id: string
    setShowConfirm: React.Dispatch<React.SetStateAction<boolean>>
}
const ConfirmModal = ({ IsActive, id, setShowConfirm }: ConfirmModalProps) => {
    const theme = useTheme();
    const { mutate: deleteCajaMutation, isPending: isLoading } = useDeleteCaja();
    const handleToggleStatus = () => {
        deleteCajaMutation(id, {
            onSuccess: () => {
                setShowConfirm(false);

            },
        });
    };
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
                    <AlertCircle size={48} className="mx-auto mb-4 text-orange-500" />
                    <h2 className="text-xl font-bold mb-2">
                        {IsActive === true
                            ? "¿Desactivar Caja?"
                            : "¿Activar Caja?"}
                    </h2>
                    <p
                        className="mb-6"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {IsActive === true
                            ? "La caja dejará de estar disponible para nuevas operaciones."
                            : "La caja estará disponible para nuevas operaciones."}
                    </p>
                    <div className="flex justify-center gap-3">
                        <button
                            onClick={() => {
                                setShowConfirm(false);
                            }}

                            className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleToggleStatus}
                            disabled={isLoading}
                            className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50"
                            style={{
                                backgroundColor: IsActive === true
                                    ? theme.palette.warning.main
                                    : theme.palette.success.main,
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Procesando...
                                </>
                            ) : IsActive === true ? (
                                "Desactivar"
                            ) : (
                                "Activar"
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>

    )
}
export default ConfirmModal