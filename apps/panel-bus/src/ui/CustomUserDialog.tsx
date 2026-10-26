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
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import React from 'react';
import { Button } from './buttons/Buttons';

interface CustomUserDialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    user?: {
        id: string;
        avatar: string;
        indexId: number;
        name: string;
        email: string;
        role: "Adm" | "comum" | "visitante";
        status: "Active" | "Suspended" | "Deleted" | "PENDING";
        lastLogin: string;
        joinDate: string;
        phone?: string;
        address?: string;
        bio?: string;
        [key: string]: any;
    };
    isEditingAvatar?: boolean;
    onToggleEditAvatar?: () => void;
    onAvatarChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    children?: React.ReactNode;
    onEditClick?: (userId: number) => void;
    showEditButton?: boolean;
    dialogWidth?: 'sm' | 'md' | 'lg' | 'xl';
}
export const CustomUserDialog: React.FC<CustomUserDialogProps> = ({
    open,
    onClose,
    title = 'Detalles',
    user,
    isEditingAvatar = false,
    onToggleEditAvatar,
    onAvatarChange,
    children,
    onEditClick,
    showEditButton = true,
    dialogWidth = 'md',
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth={dialogWidth} fullWidth>
            <DialogTitle>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="h6">{title}</Typography>
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                {user && (
                    <Box sx={{ mt: 2 }}>
                        <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
                            <Badge
                                overlap="circular"
                                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                badgeContent={
                                    isEditingAvatar && (
                                        <IconButton size="small" component="label">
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
                                    sx={{ width: 80, height: 80, mr: 3, cursor: 'pointer' }}
                                    onClick={onToggleEditAvatar}
                                />
                            </Badge>
                            <Box>
                                <Typography variant="h5">{user.name}</Typography>
                                <Typography variant="body1" color="text.secondary">
                                    {user.email}
                                </Typography>
                                <Box sx={{ display: "flex", mt: 1, gap: 1 }}>
                                    <Chip label={user.role} color="primary" size="small" />
                                    <Chip
                                        label={user.status}
                                        color={
                                            user.status === 'Active'
                                                ? 'success'
                                                : user.status === 'Suspended'
                                                    ? 'warning'
                                                    : 'error'
                                        }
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

            <DialogActions>
                <Button variant="ghost" onClick={onClose}>
                    Cerrar
                </Button>
                {user && showEditButton && onEditClick && (
                    <Button
                        variant="default"
                        leftIcon={<EditIcon />}
                        onClick={() => onEditClick(user.indexId)}
                        size='sm'
                    >
                        Editar Usuario
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};
