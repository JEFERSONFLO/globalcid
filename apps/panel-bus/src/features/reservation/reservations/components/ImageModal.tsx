import { Box, Button, Modal } from "@mui/material";

interface ImageModalProps {
    open: boolean;
    imageUrl: string;
    onClose: () => void;
}

export const ImageModal = ({ open, imageUrl, onClose }: ImageModalProps) => {
    return (
        <Modal open={open} onClose={onClose}>
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "background.paper",
                    boxShadow: 24,
                    p: 2,
                    outline: "none",
                    borderRadius: 1,
                    maxWidth: "90vw",
                    maxHeight: "90vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                }}
            >
                <img
                    src={imageUrl}
                    alt="Documento ampliado"
                    style={{
                        maxHeight: "80vh",
                        maxWidth: "100%",
                        display: "block",
                        borderRadius: "4px",
                    }}
                />
                <Button onClick={onClose} variant="outlined" sx={{ mt: 2 }}>
                    Cerrar
                </Button>
            </Box>
        </Modal>
    );
};
