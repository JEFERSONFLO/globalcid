import { UserPlus } from "lucide-react";
import type { ClientDto } from "../../../clients/interfaces/client.interface";

interface NewClientProps {
    theme: any;
    nuevoCliente: ClientDto;
    setNuevoCliente: (client: ClientDto) => void;
    registrarClienteManual: () => void;
    setRegistroManual: (param: boolean) => void;
    createNewCliente: () => void
}

const NewClient = ({
    theme,
    nuevoCliente,
    setNuevoCliente,
    /*     registrarClienteManual, */
    setRegistroManual, createNewCliente
}: NewClientProps) => {
    return (
        <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: theme.palette.action.hover }}
        >
            <h3 className="font-bold mb-4 flex items-center gap-2">
                <UserPlus size={20} />
                Registrar Nuevo Cliente
            </h3>

            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Nombre Completo *
                    </label>
                    <input
                        type="text"
                        value={nuevoCliente.firstName}
                        onChange={(e) =>
                            setNuevoCliente({
                                ...nuevoCliente,
                                firstName: e.target.value,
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
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Apellidos *
                    </label>
                    <input
                        type="text"
                        value={nuevoCliente.lastName}
                        onChange={(e) =>
                            setNuevoCliente({
                                ...nuevoCliente,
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
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Tipo de Documento *
                        </label>
                        <select
                            value={nuevoCliente.documentType || "DNI"}
                            onChange={(e) =>
                                setNuevoCliente({
                                    ...nuevoCliente,
                                    documentType: e.target.value as
                                        | "DNI"
                                        | "RUC"
                                        | "PASSPORT"
                                        | "CARNET_EXTRANJERIA",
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
                            <option value="CARNET_EXTRANJERIA">Carnet de Extranjería</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            N° Documento *
                        </label>
                        <input
                            type="text"
                            value={nuevoCliente.documentNumber}
                            onChange={(e) =>
                                setNuevoCliente({
                                    ...nuevoCliente,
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
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-medium mb-1">Teléfono</label>
                        <input
                            type="text"
                            value={nuevoCliente.phone}
                            onChange={(e) =>
                                setNuevoCliente({
                                    ...nuevoCliente,
                                    phone: e.target.value,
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
                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input
                            type="email"
                            value={nuevoCliente.email}
                            onChange={(e) =>
                                setNuevoCliente({
                                    ...nuevoCliente,
                                    email: e.target.value,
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
                    <label className="block text-sm font-medium mb-1">Dirección</label>
                    <textarea
                        value={nuevoCliente.address}
                        onChange={(e) =>
                            setNuevoCliente({
                                ...nuevoCliente,
                                address: e.target.value,
                            })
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

                <div className="flex gap-2 pt-2">
                    <button
                        onClick={createNewCliente}
                        className="flex-1 px-4 py-2 rounded-lg font-medium text-white"
                        style={{ backgroundColor: theme.palette.primary.main }}
                    >
                        Registrar y Continuar
                    </button>
                    <button
                        onClick={() => setRegistroManual(false)}
                        className="px-4 py-2 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NewClient;