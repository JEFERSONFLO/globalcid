import { Box, Button } from "@mui/material";
import { Cancel as CancelIcon, CheckCircle as CheckCircleIcon } from "@mui/icons-material";

interface Props {
    status: string;
    onApproveAll: () => void;
    onRejectAll: () => void;
}

export const DriverActionsPanel = ({
    status,
    onApproveAll,
    onRejectAll,
}: Props) => {
    const isPending = status === "Pending";

    return (
        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
            <Button
                variant="contained"
                color="error"
                startIcon={<CancelIcon />}
                onClick={onRejectAll}
                sx={{ flex: 1 }}
            >
                {isPending ? "Rechazar y Notificar" : "Marcar como Rechazado"}
            </Button>
            <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={onApproveAll}
                sx={{ flex: 1 }}
            >
                {isPending ? "Aprobar y Notificar" : "Revalidar"}
            </Button>
        </Box>
    );
};
