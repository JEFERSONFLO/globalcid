import { useTheme } from "@mui/material";
import {
    Calendar,
    Mail,
    MapPin,
    Phone,
    User
} from "lucide-react";
import type { ClientResponse } from "../../interfaces/client.interface";
import { formatCurrency, formatDate } from "../../logic/formatedate";

interface DetailsModalProps {
    showViewModal: ClientResponse
    setShowViewModal: React.Dispatch<React.SetStateAction<ClientResponse | null>>;

}
const DetailsModal = ({
    showViewModal,
    setShowViewModal
}: DetailsModalProps) => {
    const theme = useTheme();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="w-full max-w-md rounded-xl p-6"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary
                }}>
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: theme.palette.primary.main + '20' }}>
                        <User size={32} style={{ color: theme.palette.primary.main }} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">{showViewModal.firstName} {showViewModal.lastName}</h2>
                        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                            Cliente desde {formatDate(showViewModal.createdAt)}
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <Mail size={18} style={{ color: theme.palette.text.secondary }} />
                        <span>{showViewModal.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Phone size={18} style={{ color: theme.palette.text.secondary }} />
                        <span>{showViewModal.phone}</span>
                    </div>
                    <div className="flex items-start gap-3">
                        <MapPin size={18} style={{ color: theme.palette.text.secondary, marginTop: 2 }} />
                        <span>{showViewModal.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Calendar size={18} style={{ color: theme.palette.text.secondary }} />
                        <span>Última compra: {formatDate(showViewModal.lastPurchase)}</span>
                    </div>
                    <div className="flex items-center justify-between mt-6 pt-6 border-t"
                        style={{ borderColor: theme.palette.divider }}>
                        <span style={{ color: theme.palette.text.secondary }}>Total Gastado:</span>
                        <span className="text-xl font-bold" style={{ color: theme.palette.primary.main }}>
                            {formatCurrency(showViewModal.totalSpent)}
                        </span>
                    </div>
                </div>

                <div className="flex justify-end mt-8">
                    <button
                        onClick={() => setShowViewModal(null)}
                        className="px-4 py-2 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary
                        }}
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>

    )



}

export default DetailsModal