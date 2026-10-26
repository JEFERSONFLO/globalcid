
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Typography
} from "@mui/material";

import { useState } from 'react';

// Componente reutilizable para diálogos de rechazo
export const RejectDialog = ({
    open,
    onClose,
    onConfirm,
    itemId,
    itemType
}: {
    open: boolean,
    onClose: () => void,
    onConfirm: (id: string, reason: string) => void,
    itemId: string,
    itemType: string
}) => {
    const [reason, setReason] = useState('');

    const handleConfirm = () => {
        onConfirm(itemId, reason);
        setReason('');
    };

    const handleClose = () => {
        onClose();
        setReason('');
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Rechazar {itemType}</DialogTitle>
            <DialogContent>
                <Typography variant="body1" gutterBottom>
                    Por favor, indique el motivo por el cual está rechazando este {itemType.toLowerCase()}:
                </Typography>
                <TextField
                    autoFocus
                    margin="dense"
                    label="Motivo de rechazo"
                    type="text"
                    fullWidth
                    variant="outlined"
                    multiline
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>
                    Cancelar
                </Button>
                <Button
                    onClick={handleConfirm}
                    color="error"
                    disabled={!reason.trim()}
                >
                    Confirmar Rechazo
                </Button>
            </DialogActions>
        </Dialog>
    );
};
