import { useTheme } from "@mui/material";
import { CheckCircle, Loader2, Trash2 } from "lucide-react";
import { useDeleteClients } from "../../hooks/useClients";
import type { Status } from "../../types/client.type";

interface ConfirmDeleteProps {
    id: string;
    setShowDeleteConfirm: React.Dispatch<React.SetStateAction<boolean>>;
    Status: Status;
}

const ConfirmDelete = ({
    id,
    setShowDeleteConfirm,
    Status,
}: ConfirmDeleteProps) => {
    const theme = useTheme();
    const { mutate: deleteClient, isPending } = useDeleteClients();

    const handleDeleteClient = (id: string) => {
        deleteClient(id, {
            onSuccess: () => {
                setShowDeleteConfirm(false);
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
                    {Status === "Active" ? (
                        <Trash2
                            size={48}
                            className="mx-auto mb-4 "
                            style={{
                                color: theme.palette.error.main,
                            }}
                        />
                    ) : (
                        <CheckCircle
                            size={48}
                            className="mx-auto mb-4 "
                            style={{
                                color: theme.palette.success.main,
                            }}
                        />
                    )}

                    <h2 className="text-xl font-bold mb-2">
                        {Status === "Active" ? "¿Desactivar Cliente?" : "¿Activar Cliente?"}
                    </h2>
                    <p className="mb-6" style={{ color: theme.palette.text.secondary }}>

                        {Status === "Active"
                            ? `El cliente será desactivado y no podrá acceder al sistema.
     Esta acción se puede revertir más adelante.`
                            : `El cliente será activado nuevamente y podrá acceder al sistema.
     Esta acción se puede revertir más adelante.`}

                    </p>
                    <div className="flex justify-center gap-3">
                        <button
                            onClick={() => setShowDeleteConfirm(false)}
                            disabled={isPending}
                            className="px-4 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={() => handleDeleteClient(id)}
                            disabled={isPending}
                            className="px-4 py-2 rounded-lg font-medium text-white hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px] cursor-pointer"

                            style={{
                                backgroundColor: Status === "Active" ? theme.palette.error.main : theme.palette.success.main,
                                color: theme.palette.text.primary,
                            }}
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Desactivando...
                                </>
                            ) : (
                                <>
                                    {Status == "Active" ? "Desactivar" : "Activar"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDelete;
