import React, { useState } from 'react';
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button as MuiButton,
    Box,
    Grid,
    TextField,
    Typography,
    Alert,
    Snackbar,
} from "@mui/material";

import * as LucideIcons from 'lucide-react';
import { useCreateService } from '../hook/useBuses';
import type { ServicesData } from '../types/Route.type';

const popularIcons = [
    'Wifi', 'Tv', 'Snowflake', 'BatteryCharging', 'Coffee', 'Utensils', 'Wine', 'Music', 'Film',
    'Car', 'Bus', 'Train', 'Plane', 'Ship', 'MonitorPlay',
    'Phone', 'MessageCircle', 'Mail',
    'Shield', 'Lock', 'Settings',
    'Users', 'User', 'Briefcase',
    'Star', 'Heart', 'FileText', 'Gamepad', 'BookOpen', 'HelpCircle',
];

interface CreateServiceModalProps {
    open: boolean;
    onClose: () => void;
}

export const CreateServiceModal: React.FC<CreateServiceModalProps> = ({ open, onClose }) => {
    const [serviceName, setServiceName] = useState('');
    const [selectedIcon, setSelectedIcon] = useState<string>('');
    const [errors, setErrors] = useState<{ name?: string; icon?: string }>({});
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success'
    });

    const createServiceMutation = useCreateService();

    const validateForm = () => {
        const newErrors: { name?: string; icon?: string } = {};
        if (!serviceName.trim()) newErrors.name = 'El nombre del servicio es requerido';
        else if (serviceName.trim().length < 2) newErrors.name = 'El nombre debe tener al menos 2 caracteres';
        if (!selectedIcon) newErrors.icon = 'Debe seleccionar un icono';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleCreateService = () => {
        if (!validateForm()) return;

        const iconKey = selectedIcon



        const data: ServicesData = { name: serviceName.trim(), icon: iconKey };

        createServiceMutation.mutate(data, {
            onSuccess: () => {
                setSnackbar({ open: true, message: 'Servicio creado correctamente', severity: 'success' });
                handleClose();
            },
            onError: (err: any) => {
                console.error('Error al crear servicio:', err);
                setSnackbar({ open: true, message: 'Error al crear el servicio', severity: 'error' });
            },
        });
    };

    const handleClose = () => {
        setServiceName('');
        setSelectedIcon('');
        setErrors({});
        onClose();
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const getIconComponent = (iconName: string) => {
        const Icon = LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<LucideIcons.LucideProps>;
        return <Icon size={24} />;
    };


    return (
        <>
            <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>Crear Nuevo Servicio</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Nombre del Servicio"
                            value={serviceName}
                            onChange={(e) => setServiceName(e.target.value)}
                            error={!!errors.name}
                            helperText={errors.name}
                            placeholder="Ej: WiFi, Aire Acondicionado, TV, etc."
                            sx={{ mb: 3 }}
                        />

                        <Typography variant="h6" gutterBottom>Seleccionar Icono</Typography>
                        {errors.icon && <Alert severity="error" sx={{ mb: 2 }}>{errors.icon}</Alert>}

                        <Grid container spacing={1} sx={{ maxHeight: 400, overflow: 'auto' }}>
                            {popularIcons.map((iconName) => {
                                const isSelected = selectedIcon === iconName;
                                return (
                                    <Grid key={iconName}>
                                        <MuiButton
                                            fullWidth
                                            variant={isSelected ? "contained" : "outlined"}
                                            onClick={() => setSelectedIcon(iconName)}
                                            sx={{
                                                flexDirection: 'column',
                                                height: 80,
                                                p: 1,
                                                minWidth: 'auto',
                                                border: isSelected ? '2px solid' : '1px solid',
                                                borderColor: isSelected ? 'primary.main' : 'divider'
                                            }}
                                        >
                                            {getIconComponent(iconName)}
                                            <Typography
                                                variant="caption"
                                                sx={{ mt: 0.5, fontSize: '0.6rem', lineHeight: 1.2, textAlign: 'center' }}
                                            >
                                                {iconName}
                                            </Typography>
                                        </MuiButton>
                                    </Grid>
                                );
                            })}
                        </Grid>

                        {selectedIcon && (
                            <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                                <Typography variant="subtitle2" gutterBottom>Vista previa:</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    {getIconComponent(selectedIcon)}
                                    <Typography variant="body1">{serviceName || 'Nombre del servicio'}</Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                    Icono seleccionado: {selectedIcon}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </DialogContent>

                <DialogActions>
                    <MuiButton onClick={handleClose} >Cancelar</MuiButton>
                    <MuiButton
                        onClick={handleCreateService}
                        variant="contained"
                    >
                        Crear Servicio
                    </MuiButton>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};
