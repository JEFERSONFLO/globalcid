import { useTheme } from "@mui/material";
import { Edit2, Mail, Phone, MapPin as Pin, User } from "lucide-react";
import type {
    ClientDto,
    ClientResponse,
} from "../../../clients/interfaces/client.interface";

interface ClientProps {
    cliente: ClientResponse;
    setStep: (step: number) => void;
    setRegistroManual: (param: boolean) => void;
    setDni: (dni: string) => void;
    setNuevoCliente: (cliente: ClientDto) => void;
}
const Client = ({
    cliente,
    setStep,
    setRegistroManual,
    setDni,
    /*  setNuevoCliente, */
}: ClientProps) => {
    const theme = useTheme();
    return (
        <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: theme.palette.action.hover }}
        >
            <div className="flex items-center gap-3 mb-4">
                <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: theme.palette.primary.main + "20" }}
                >
                    <User size={24} style={{ color: theme.palette.primary.main }} />
                </div>
                <div>
                    <h3 className="font-bold">
                        {cliente.firstName} {cliente.lastName}
                    </h3>
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {cliente.documentType}: {cliente.documentNumber}
                    </p>
                </div>
            </div>

            <div className="space-y-2 mb-4">
                {cliente.email && (
                    <div className="flex items-center gap-2 text-sm">
                        <Mail size={14} style={{ color: theme.palette.text.secondary }} />
                        <span>{cliente.email}</span>
                    </div>
                )}
                {cliente.phone && (
                    <div className="flex items-center gap-2 text-sm">
                        <Phone size={14} style={{ color: theme.palette.text.secondary }} />
                        <span>{cliente.phone}</span>
                    </div>
                )}
                {cliente.address && (
                    <div className="flex items-center gap-2 text-sm">
                        <Pin size={14} style={{ color: theme.palette.text.secondary }} />
                        <span>{cliente.address}</span>
                    </div>
                )}
            </div>

            <div className="flex gap-2">
                <button
                    onClick={() => setStep(2)}
                    className="flex-1 px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: theme.palette.primary.main }}
                >
                    Continuar
                </button>
                <button
                    onClick={() => {
                        setRegistroManual(true);
                        /*                         setNuevoCliente({
                                                                firstName: cliente.firstName,
                                                                lastName: cliente.lastName,
                                                                email: cliente.email || "",
                                                                phone: cliente.phone || "",
                                                                address: cliente.address || "",
                                                                documentType: cliente.documentType,
                                                                documentNumber: cliente.documentNumber,
                                    
                                                            }); */
                    }}
                    className="px-4 py-2 rounded-lg font-medium"
                    style={{
                        backgroundColor: theme.palette.warning.main + "20",
                        color: theme.palette.warning.main,
                    }}
                >
                    <Edit2 size={16} />
                </button>
                <button
                    onClick={() => {
                        setDni("");
                        setRegistroManual(false);
                    }}
                    className="px-4 py-2 rounded-lg font-medium"
                    style={{
                        backgroundColor: theme.palette.error.main + "20",
                        color: theme.palette.error.main,
                    }}
                >
                    Cambiar
                </button>
            </div>
        </div>
    );
};
export default Client;
