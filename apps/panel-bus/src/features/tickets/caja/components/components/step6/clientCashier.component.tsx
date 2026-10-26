import { User } from "lucide-react";
import type { ClientResponse } from "../../../../clients/interfaces/client.interface";

interface ClientCashierStepseisProps {
    theme: any,
    cliente: ClientResponse;
    clienteTieneDatosFactura: any
    getRucCliente: any
    getRazonSocialCliente: any
}

const ClientCashierStepseis = ({ theme, cliente, clienteTieneDatosFactura, getRucCliente, getRazonSocialCliente }: ClientCashierStepseisProps) => {
    return (
        <div
            className="mb-6 p-3 rounded-lg"
            style={{ backgroundColor: theme.palette.action.hover }}
        >
            <div className="flex items-center gap-3">
                <User size={20} style={{ color: theme.palette.text.secondary }} />
                <div>
                    <p className="font-medium">
                        {cliente.firstName} {cliente.lastName}
                    </p>
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {cliente.documentType}: {cliente.documentNumber}
                    </p>
                    {clienteTieneDatosFactura() && (
                        <div
                            className="mt-2 pt-2 border-t"
                            style={{ borderColor: theme.palette.divider }}
                        >
                            <p
                                className="text-xs"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                <span className="font-medium">RUC:</span> {getRucCliente()}
                            </p>
                            <p
                                className="text-xs"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                <span className="font-medium">Razón Social:</span>{" "}
                                {getRazonSocialCliente()}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
export default ClientCashierStepseis;
