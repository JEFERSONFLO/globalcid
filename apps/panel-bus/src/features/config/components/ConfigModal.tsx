import CloseIcon from "@mui/icons-material/Close";
import { Box, Divider, IconButton, Modal, Paper, Typography } from "@mui/material";

interface ConfigModalProps {
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    header?: string;
    icon?: React.ReactNode;
    description?: React.ReactNode;
    actions?: ((ref: any) => React.ReactNode[]) | React.ReactNode[];
    childrenRef?: any;
}

const ConfigModal = ({
    open,
    onClose,
    children,
    header,
    icon,
    description,
}: ConfigModalProps) => {
    return (
        <Modal
            open={open}
            onClose={onClose}
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Paper
                sx={{
                    borderRadius: 3,
                    maxHeight: "95vh",
                    overflow: "hidden",
                    outline: "none",
                    boxShadow: 24,
                    position: "relative",
                    width: "80%",
                    maxWidth: 700,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {/* BOTÓN CERRAR */}
                <IconButton
                    onClick={onClose}
                    sx={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        bgcolor: "background.paper",
                        "&:hover": {
                            bgcolor: "action.hover",
                        },
                        zIndex: 2,
                    }}
                >
                    <CloseIcon />
                </IconButton>

                {/* HEADER */}
                {header && (
                    <Box
                        sx={{
                            p: 3,
                            pb: 2,
                            position: "sticky",
                            top: 0,
                            backgroundColor: "background.paper",
                            zIndex: 1,
                            borderBottom: 1,
                            borderColor: "divider",
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                            <Box sx={{ fontSize: 32, color: "primary.main", mr: 2 }}>
                                {icon}
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h5" component="h1" gutterBottom>
                                    {header}
                                </Typography>
                                {description}
                            </Box>
                        </Box>

                        <Divider />
                    </Box>
                )}

                {/* CONTENIDO */}
                <Box
                    sx={{
                        overflow: "auto",
                        flex: 1,
                        p: 3,
                        pt: header ? 1 : 3,
                    }}
                >
                    {children}
                </Box>

                {/* FOOTER CON BOTONES */}
                {/* {actions && (
                    <Box
                        sx={{
                            p: 2,
                            borderTop: 1,
                            borderColor: "divider",
                            backgroundColor: "background.paper",
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 2,
                            position: "sticky",
                            bottom: 0,
                            zIndex: 2,
                        }}
                    >
                        {Array.isArray(actions)
                            ? actions.map((btn, idx) => (
                                <Box key={idx}>{btn}</Box>
                            ))
                            : actions(childrenRef).map((btn, idx) => (
                                <Box key={idx}>{btn}</Box>
                            ))}
                    </Box>
                )} */}
            </Paper>
        </Modal>
    );
};

export default ConfigModal;
