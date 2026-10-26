import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import PauseIcon from "@mui/icons-material/Pause";
import {
    Avatar,
    Badge,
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
import { CheckIcon } from "lucide-react";
import React from "react";
import type { WithUser } from "../features/users/all-users/types/uset.type";
import { Button } from "./buttons/Buttons";

interface CustomUserDialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    user?: WithUser;
    isEditingAvatar?: boolean;
    onToggleEditAvatar?: () => void;
    onAvatarChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    children?: React.ReactNode;
    onEditClick?: (userId: number) => void;
    onSuspendClick?: (userId: number) => void; // Nueva prop
    onDeleteClick?: (userId: number) => void; // Nueva prop
    showEditButton?: boolean;
    showSuspendButton?: boolean; // Nueva prop
    showDeleteButton?: boolean; // Nueva prop
    dialogWidth?: "sm" | "md" | "lg" | "xl";
}

export const CustomUserDialog: React.FC<CustomUserDialogProps> = ({
    open,
    onClose,
    title = "Detalles",
    user,
    isEditingAvatar = false,
    onToggleEditAvatar,
    onAvatarChange,
    children,
    onEditClick,
    onSuspendClick,
    onDeleteClick,
    showEditButton = true,
    showSuspendButton = true, // Nueva prop con valor por defecto
    showDeleteButton = true, // Nueva prop con valor por defecto
    dialogWidth = "md",
}) => {
    const theme = useTheme();

    // Función para manejar la suspensión
    const handleSuspend = () => {
        if (user && onSuspendClick) {
            onSuspendClick(user.indexId);
            onClose(); // Cerrar el diálogo después de la acción
        }
    };

    // Función para manejar la eliminación
    const handleDelete = () => {
        if (user && onDeleteClick) {
            onDeleteClick(user.indexId);
            onClose(); // Cerrar el diálogo después de la acción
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
                    "& .MuiDivider-root": {
                        borderColor: theme.palette.mode === "dark" ? "#30363d" : "#e1e4e8",
                    },
                }}
            >
                {user && (
                    <Box sx={{ mt: 2 }}>
                        <Box display="flex" alignItems="center" mb={4}>
                            <Badge
                                overlap="circular"
                                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                badgeContent={
                                    isEditingAvatar && (
                                        <IconButton
                                            size="small"
                                            component="label"
                                            sx={{
                                                backgroundColor: theme.palette.primary.main,
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: theme.palette.primary.dark,
                                                },
                                            }}
                                        >
                                            <EditIcon fontSize="small" />
                                            <input
                                                type="file"
                                                hidden
                                                accept="image/*"
                                                onChange={onAvatarChange}
                                            />
                                        </IconButton>
                                    )
                                }
                            >
                                <Avatar
                                    src={user.avatar}
                                    alt={user.name}
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        mr: 3,
                                        cursor: "pointer",
                                        border: `2px solid ${theme.palette.mode === "dark" ? "#30363d" : "#e1e4e8"
                                            }`,
                                    }}
                                    onClick={onToggleEditAvatar}
                                />
                            </Badge>
                            <Box>
                                <Typography variant="h5" color={theme.palette.text.primary}>
                                    {user.name}
                                </Typography>
                                <Typography
                                    variant="body1"
                                    color={theme.palette.text.secondary}
                                >
                                    {user.email}
                                </Typography>
                                <Box display="flex" mt={1} gap={1}>
                                    <Chip
                                        label={user.role}
                                        color="primary"
                                        size="small"
                                        sx={{
                                            backgroundColor: theme.palette.primary.main,
                                            color: "white",
                                        }}
                                    />
                                    <Chip
                                        label={user.status}
                                        sx={{
                                            backgroundColor:
                                                user.status === "Active"
                                                    ? theme.palette.success.main
                                                    : user.status === "Suspended"
                                                        ? theme.palette.warning.main
                                                        : theme.palette.error.main,
                                            color: "white",
                                        }}
                                        size="small"
                                    />
                                </Box>
                            </Box>
                        </Box>

                        {/* 🔽 Contenido personalizado */}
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
                    gap: 1, // Espacio entre botones
                }}
            >
                <Button onClick={onClose}>Cerrar</Button>

                {/* Botón de Suspender - Siempre visible cuando se requiere */}
                {user && showSuspendButton && onSuspendClick && (
                    <Button
                        variant="subtle"
                        leftIcon={<PauseIcon />}
                        onClick={handleSuspend}
                        size="sm"
                        disabled={user.status === "Deleted"}
                    >
                        {user.status === "Active" ? "Suspender" : "Reactivar"}
                    </Button>
                )}

                {/* Botón de Eliminar - Siempre visible cuando se requiere */}
                {user && showDeleteButton && onDeleteClick && (
                    <Button
                        variant={user.status === "Deleted" ? "success" : "destructive"} // ✅ cambia color
                        leftIcon={
                            user.status === "Deleted" ? <CheckIcon /> : <DeleteIcon />
                        }
                        onClick={handleDelete}
                        size="sm"
                    >
                        {user.status === "Deleted" ? "Activar" : "Eliminar"}{" "}
                        {/* ✅ cambia texto */}
                    </Button>
                )}

                {/* Botón de Editar */}
                {user && showEditButton && onEditClick && (
                    <Button
                        variant="default"
                        leftIcon={<EditIcon />}
                        onClick={() => onEditClick(user.indexId)}
                        size="sm"
                    >
                        Editar Usuario
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};
