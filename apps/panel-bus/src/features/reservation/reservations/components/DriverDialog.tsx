// components/DriverDialog.tsx
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";
import type { FC } from "react";

interface ApproveDialogData {
    invalidFaces?: any[];
    invalidDocuments?: any[];
    invalidPhotos?: any[];
}

interface DriverDialogProps {
    type: "approve" | "reject";
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    approveDialogData?: ApproveDialogData | null;
}

export const DriverDialog: FC<DriverDialogProps> = ({
    type,
    open,
    onClose,
    onConfirm,
    approveDialogData = null,
}) => {
    if (type === "reject") {
        return (
            <Dialog open={open} onClose={onClose}>
                <DialogTitle>Confirmar Rechazo</DialogTitle>
                <DialogContent>
                    <Typography>Al rechazar, se aplicará lo siguiente:</Typography>
                    <ul>
                        <li>Solo se enviarán como rechazados los elementos que fueron marcados como tal.</li>
                        <li>Los elementos que ya fueron enviados no se modificarán.</li>
                        <li>Los elementos pendientes se enviarán automáticamente como rechazados.</li>
                    </ul>
                    <Typography sx={{ mt: 1 }}>
                        Por favor, revise todo antes de continuar.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} color="primary">Cancelar</Button>
                    <Button onClick={onConfirm} color="error" variant="contained">
                        Rechazar y Notificar
                    </Button>
                </DialogActions>
            </Dialog>
        );
    }

    // Modal de aprobación
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Aprobar Conductor</DialogTitle>
            <DialogContent>
                {approveDialogData ? (
                    <>
                        <Typography sx={{ mb: 2 }} color="error">
                            Atención: Hay elementos rechazados que no permiten aprobar.
                        </Typography>

                        {approveDialogData.invalidFaces?.length ? (
                            <>
                                <Typography variant="subtitle1">Fotos del Conductor Rechazadas:</Typography>
                                <ul>
                                    {approveDialogData.invalidFaces.map((face) => (
                                        <li key={face.id}>{face.type} - {face.status}</li>
                                    ))}
                                </ul>
                            </>
                        ) : null}

                        {approveDialogData.invalidDocuments?.length ? (
                            <>
                                <Typography variant="subtitle1">Documentos Rechazados:</Typography>
                                <ul>
                                    {approveDialogData.invalidDocuments.map((doc) => (
                                        <li key={doc.id}>{doc.type} - {doc.status}</li>
                                    ))}
                                </ul>
                            </>
                        ) : null}

                        {approveDialogData.invalidPhotos?.length ? (
                            <>
                                <Typography variant="subtitle1">Fotos del Vehículo Rechazadas:</Typography>
                                <ul>
                                    {approveDialogData.invalidPhotos.map((photo) => (
                                        <li key={photo.id}>{photo.type} - {photo.status}</li>
                                    ))}
                                </ul>
                            </>
                        ) : null}
                    </>
                ) : (
                    <Typography sx={{ mt: 1 }}>
                        ¿Todos los datos han sido validados correctamente? Si no es así,
                        por favor revise la información antes de continuar.
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary">Cancelar</Button>
                {!approveDialogData && (
                    <Button onClick={onConfirm} color="success" variant="contained">
                        Aprobar y Notificar
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};
