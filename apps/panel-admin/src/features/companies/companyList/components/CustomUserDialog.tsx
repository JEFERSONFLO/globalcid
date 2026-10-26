import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
    Avatar,
    Box,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Typography,
    useTheme,
} from "@mui/material";
import React from "react";
import { Button } from "../../../../ui/buttons/Buttons";
import type { Companie } from "../services/companies.service";


interface CustomCompanyDialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    company?: Companie;

    children?: React.ReactNode;

    onEditClick?: (companyId: string) => void;
    onDeleteClick?: (companyId: string) => void;

    showEditButton?: boolean;
    showDeleteButton?: boolean;

    dialogWidth?: "sm" | "md" | "lg" | "xl";
}

export const CustomCompanyDialog: React.FC<CustomCompanyDialogProps> = ({
    open,
    onClose,
    title = "Detalles de la Empresa",
    company,
    children,
    onEditClick,
    onDeleteClick,
    showEditButton = true,
    showDeleteButton = true,
    dialogWidth = "md",
}) => {
    const theme = useTheme();

    const handleDelete = () => {
        if (company && onDeleteClick) {
            onDeleteClick(company.id);
            onClose();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={dialogWidth}
            fullWidth
            sx={{
                "& .MuiDialog-paper": {
                    backgroundColor: theme.palette.background.paper,
                    backgroundImage: "none",
                },
            }}
        >
            <DialogTitle
                sx={{
                    backgroundColor: theme.palette.background.paper,
                    borderBottom: `1px solid ${theme.palette.mode === "dark" ? "#30363d" : "#e1e4e8"
                        }`,
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" color={theme.palette.text.primary}>
                        {title}
                    </Typography>

                    <IconButton
                        onClick={onClose}
                        sx={{
                            color: theme.palette.text.secondary,
                            "&:hover": {
                                backgroundColor:
                                    theme.palette.mode === "dark"
                                        ? "rgba(255,255,255,0.1)"
                                        : "rgba(0,0,0,0.04)",
                            },
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <DialogContent
                dividers
                sx={{
                    backgroundColor: theme.palette.background.paper,
                }}
            >
                {company && (
                    <Box sx={{ mt: 2 }}>
                        {/* Logo + datos principales */}
                        <Box display="flex" alignItems="center" mb={4} gap={3}>
                            <Avatar
                                src={company?.publicData?.logoUrl}
                                alt={company.name}
                                sx={{
                                    width: 80,
                                    height: 80,
                                    border: `2px solid ${theme.palette.mode === "dark"
                                        ? "#30363d"
                                        : "#e1e4e8"
                                        }`,
                                }}
                            />

                            <Box>
                                <Typography variant="h5" color={theme.palette.text.primary}>
                                    {company.name}
                                </Typography>

                                <Typography variant="body1" color={theme.palette.text.secondary}>
                                    RUC: {company.ruc}
                                </Typography>

                                <Chip
                                    label={company.status}
                                    size="small"
                                    sx={{
                                        mt: 1,
                                        backgroundColor:
                                            company.status === "ACTIVE"
                                                ? theme.palette.success.main
                                                : theme.palette.error.main,
                                        color: "white",
                                    }}
                                />
                            </Box>
                        </Box>

                        {/* Contenido personalizado */}
                        {children}
                    </Box>
                )}
            </DialogContent>

            <DialogActions
                sx={{
                    backgroundColor: theme.palette.background.paper,
                    borderTop: `1px solid ${theme.palette.mode === "dark" ? "#30363d" : "#e1e4e8"
                        }`,
                    padding: "16px 24px",
                    gap: 1,
                }}
            >
                <Button onClick={onClose}>Cerrar</Button>

                {company && showDeleteButton && onDeleteClick && (
                    <Button
                        variant="destructive"
                        leftIcon={<DeleteIcon />}
                        onClick={handleDelete}
                        size="sm"
                    >
                        Eliminar Empresa
                    </Button>
                )}

                {company && showEditButton && onEditClick && (
                    <Button
                        variant="default"
                        leftIcon={<EditIcon />}
                        onClick={() => onEditClick(company.id)}
                        size="sm"
                    >
                        Editar Empresa
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};
