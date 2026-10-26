import { useTheme } from "@mui/material";
import { Search, User } from "lucide-react";

import type {
    ClientDto,
    ClientResponse,
} from "../../../clients/interfaces/client.interface";

import Client from "../Client/client";
import NewClient from "../Client/newClient";
import { useSunatSearchUser } from "../../../../../hooks/useSunat";

interface Step1Props {
    dni: string;
    setDni: (param: string) => void;
    buscarClientePorDNI: () => void;
    clients: ClientResponse[];
    cliente: ClientResponse;
    setCliente: (cli: ClientResponse) => void;
    setRegistroManual: (param: boolean) => void;
    registroManual: boolean;
    nuevoCliente: ClientDto;
    setNuevoCliente: (param: ClientDto) => void;
    registrarClienteManual: () => void;
    setStep: (step: number) => void;
    createNewCliente: () => void;
}

const Step1 = ({
    dni,
    setDni,
    clients,
    setCliente,
    cliente,
    setRegistroManual,
    registroManual,
    nuevoCliente,
    setNuevoCliente,
    registrarClienteManual,
    setStep,
    createNewCliente,
}: Step1Props) => {
    const theme = useTheme();

    const { mutate: searchSunat, isPending } = useSunatSearchUser();

    const handleSearch = () => {
        if (!dni) return;

        // DNI = 8 | RUC = 11
        const tipoDoc = dni.length === 11 ? "6" : "1";

        searchSunat(
            {
                docIdentidad: dni,
                tipoDoc,
            },
            {
                onSuccess: (response) => {
                    const data = response?.data?.data;

                    if (!data) return;

                    setRegistroManual(true);

                    // =========================
                    // RUC
                    // =========================
                    if (data.tipoDoc === "6") {
                        setNuevoCliente({
                            ...nuevoCliente,
                            documentType: "RUC",
                            documentNumber: data.docIdentidad || "",
                            firstName: data.razon_social || "",
                            lastName: "",
                            address: data.direccion || "",
                        });

                        return;
                    }

                    // =========================
                    // DNI
                    // =========================
                    if (data.tipoDoc === "1") {
                        setNuevoCliente({
                            ...nuevoCliente,
                            documentType: "DNI",
                            documentNumber: data.docIdentidad || "",
                            firstName:
                                data.nombres ||
                                data.nombre ||
                                "",
                            lastName: data.apellidos || "",
                            address: data.direccion || "",
                        });

                        return;
                    }
                },
                onError: (error) => {
                    console.error("Error buscando cliente:", error);
                },
            }
        );
    };

    return (
        <div
            className="rounded-xl p-6"
            style={{ backgroundColor: theme.palette.background.paper }}
        >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                <User size={24} />
                Datos del Cliente
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* BUSQUEDA */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Buscar por DNI o RUC
                        </label>

                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={dni}
                                onChange={(e) => setDni(e.target.value)}
                                placeholder="Ingrese DNI o RUC"
                                className="flex-1 px-3 py-2 rounded-lg"
                                style={{
                                    backgroundColor:
                                        theme.palette.background.default,
                                    color: theme.palette.text.primary,
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            />

                            <button
                                onClick={handleSearch}
                                disabled={isPending}
                                className="px-4 py-2 rounded-lg font-medium flex items-center justify-center"
                                style={{
                                    backgroundColor:
                                        theme.palette.primary.main,
                                    color: "white",
                                    opacity: isPending ? 0.7 : 1,
                                }}
                            >
                                <Search size={18} />
                            </button>
                        </div>
                    </div>

                    {/* CLIENTES EXISTENTES */}
                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Clientes Existentes
                        </label>

                        <div className="space-y-2">
                            {clients.map((cli) => (
                                <button
                                    key={cli.id}
                                    onClick={() => {
                                        setCliente(cli);
                                        setRegistroManual(false);
                                    }}
                                    className={`w-full text-left p-3 rounded-lg transition-all ${
                                        cliente?.id === cli.id ? "ring-2" : ""
                                    }`}
                                    style={{
                                        backgroundColor:
                                            cliente?.id === cli.id
                                                ? theme.palette.primary.main +
                                                  "20"
                                                : theme.palette.action.hover,
                                        border: `1px solid ${
                                            cliente?.id === cli.id
                                                ? theme.palette.primary.main
                                                : theme.palette.divider
                                        }`,
                                    }}
                                >
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-medium">
                                                {cli.firstName} {cli.lastName}
                                            </p>

                                            <p
                                                className="text-sm"
                                                style={{
                                                    color:
                                                        theme.palette.text
                                                            .secondary,
                                                }}
                                            >
                                                {cli.documentType}:{" "}
                                                {cli.documentNumber}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* INFORMACION CLIENTE */}
                <div className="space-y-4">
                    {registroManual ? (
                        <NewClient
                            theme={theme}
                            nuevoCliente={nuevoCliente}
                            registrarClienteManual={registrarClienteManual}
                            setNuevoCliente={setNuevoCliente}
                            setRegistroManual={setRegistroManual}
                            createNewCliente={createNewCliente}
                        />
                    ) : cliente ? (
                        <Client
                            cliente={cliente}
                            setStep={setStep}
                            setDni={setDni}
                            setNuevoCliente={setNuevoCliente}
                            setRegistroManual={setRegistroManual}
                        />
                    ) : (
                        <div className="text-center py-8">
                            <User
                                size={48}
                                className="mx-auto mb-4 opacity-50"
                            />

                            <p className="text-lg font-medium">
                                Seleccione un cliente
                            </p>

                            <p
                                className="text-sm mt-2"
                                style={{
                                    color: theme.palette.text.secondary,
                                }}
                            >
                                Busque por DNI, RUC o regístrelo
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Step1;