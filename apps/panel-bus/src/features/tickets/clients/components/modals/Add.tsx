import { useTheme } from "@mui/material";
import { useCreateClients } from "../../hooks/useClients";
import type { ClientDto } from "../../interfaces/client.interface";
import { useState } from "react";
import type { DocumentTypeClient } from "../../types/client.type";

interface AddClientProps {
    setShowAddModal: React.Dispatch<React.SetStateAction<boolean>>;
}
const AddClient = ({ setShowAddModal }: AddClientProps) => {
    const { mutate: createClient } = useCreateClients();
    const [newClient, setNewClient] = useState<ClientDto>({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        registeredByCashRegisterId: "",
        address: "",
        documentType: "DNI",
        documentNumber: "",
    });
    // Agregar nuevo cliente
    const handleAddClient = () => {
        if (!newClient.firstName || !newClient.email || !newClient.phone) return;

        const client: ClientDto = {
            ...newClient,
        };

        createClient(client, {
            onSuccess: () => {
                // Limpiar formulario y cerrar modal
                setNewClient({
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: "",
                    registeredByCashRegisterId: "",
                    address: "",
                    documentType: "DNI",
                    documentNumber: "",
                });
                setShowAddModal(false);
            },
            onError: (error: Error) => {
                console.error("Error creando cliente:", error.message);
            },
        });
    };

    const theme = useTheme();
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div
                className="w-full max-w-md rounded-xl p-6"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
            >
                <h2 className="text-xl font-bold mb-6">Agregar Nuevo Cliente</h2>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Nombres *
                            </label>
                            <input
                                type="text"
                                value={newClient.firstName}
                                onChange={(e) =>
                                    setNewClient({ ...newClient, firstName: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Apellidos *
                            </label>
                            <input
                                type="text"
                                value={newClient.lastName}
                                onChange={(e) =>
                                    setNewClient({
                                        ...newClient,
                                        lastName: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Email *</label>
                            <input
                                type="email"
                                value={newClient.email}
                                onChange={(e) =>
                                    setNewClient({ ...newClient, email: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Teléfono *
                            </label>
                            <input
                                type="tel"
                                value={newClient.phone}
                                onChange={(e) =>
                                    setNewClient({ ...newClient, phone: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Tipo de documento
                            </label>

                            <select
                                value={newClient.documentType}
                                onChange={(e) =>
                                    setNewClient({
                                        ...newClient,
                                        documentType: e.target.value as DocumentTypeClient,
                                    })
                                }
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            >
                                <option value="DNI">DNI</option>
                                <option value="RUC">RUC</option>
                                <option value="PASSPORT">Pasaporte</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Número de documento
                            </label>
                            <input
                                type="tel"
                                value={newClient.documentNumber}
                                onChange={(e) =>
                                    setNewClient({
                                        ...newClient,
                                        documentNumber: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Dirección</label>
                        <textarea
                            value={newClient.address}
                            onChange={(e) =>
                                setNewClient({ ...newClient, address: e.target.value })
                            }
                            rows={2}
                            className="w-full px-3 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                    <button
                        onClick={() => setShowAddModal(false)}
                        className="px-4 py-2 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleAddClient}
                        className="px-4 py-2 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: "white",
                        }}
                    >
                        Agregar
                    </button>
                </div>
            </div>
        </div>
    );
};
export default AddClient;
