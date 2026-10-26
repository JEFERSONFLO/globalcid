import React, { useState } from 'react';
import { useTheme } from "@mui/material";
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
    const theme = useTheme();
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

        const iconKey = selectedIcon;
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

    if (!open) return null;

    return (
        <>
            {/* Overlay */}
            <div
                style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 50,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',

                }}
                onClick={handleClose}
            >
                {/* Modal */}
                <div
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderRadius: '12px',
                        maxWidth: '900px',
                        width: '100%',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: theme.shadows[10],
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: '1.5rem 1.5rem 0.5rem 1.5rem',
                            borderBottom: `1px solid ${theme.palette.divider}`,
                        }}
                    >
                        <h2
                            style={{
                                fontSize: '1.25rem',
                                fontWeight: 600,
                                color: theme.palette.text.primary,
                                margin: 0,
                            }}
                        >
                            Crear Nuevo Servicio
                        </h2>
                    </div>

                    {/* Content */}
                    <div
                        style={{
                            padding: '1.5rem',
                            overflowY: 'auto',
                            flex: 1,
                        }}
                    >
                        <div style={{ marginTop: '0.5rem' }}>
                            {/* Input Nombre */}
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label
                                    style={{
                                        display: 'block',
                                        fontSize: '0.875rem',
                                        fontWeight: 500,
                                        marginBottom: '0.25rem',
                                        color: theme.palette.text.secondary,
                                    }}
                                >
                                    Nombre del Servicio
                                </label>
                                <input
                                    type="text"
                                    value={serviceName}
                                    onChange={(e) => setServiceName(e.target.value)}
                                    placeholder="Ej: WiFi, Aire Acondicionado, TV, etc."
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem 0.75rem',
                                        fontSize: '0.875rem',
                                        border: `1px solid ${errors.name ? theme.palette.error.main : theme.palette.divider}`,
                                        borderRadius: '6px',
                                        backgroundColor: theme.palette.background.paper,
                                        color: theme.palette.text.primary,
                                        outline: 'none',
                                        transition: 'border-color 0.2s',
                                    }}
                                    onFocus={(e) => {
                                        e.currentTarget.style.borderColor = theme.palette.primary.main;
                                    }}
                                    onBlur={(e) => {
                                        e.currentTarget.style.borderColor = errors.name ? theme.palette.error.main : theme.palette.divider;
                                    }}
                                />
                                {errors.name && (
                                    <div
                                        style={{
                                            fontSize: '0.75rem',
                                            marginTop: '0.25rem',
                                            color: theme.palette.error.main,
                                        }}
                                    >
                                        {errors.name}
                                    </div>
                                )}
                            </div>

                            {/* Selección de Icono */}
                            <div>
                                <h4
                                    style={{
                                        fontSize: '1rem',
                                        fontWeight: 600,
                                        marginBottom: '0.5rem',
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    Seleccionar Icono
                                </h4>

                                {errors.icon && (
                                    <div
                                        style={{
                                            padding: '0.75rem 1rem',
                                            borderRadius: '6px',
                                            marginBottom: '0.75rem',
                                            backgroundColor: theme.palette.error.light,
                                            color: theme.palette.error.dark,
                                            border: `1px solid ${theme.palette.error.main}`,
                                        }}
                                    >
                                        {errors.icon}
                                    </div>
                                )}

                                <div
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))',
                                        gap: '0.5rem',
                                        maxHeight: '400px',
                                        overflowY: 'auto',
                                        padding: '0.25rem',
                                    }}
                                >
                                    {popularIcons.map((iconName) => {
                                        const isSelected = selectedIcon === iconName;
                                        return (
                                            <button
                                                key={iconName}
                                                onClick={() => setSelectedIcon(iconName)}
                                                style={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    padding: '0.5rem',
                                                    borderRadius: '6px',
                                                    height: '70px',
                                                    border: isSelected
                                                        ? `2px solid ${theme.palette.primary.main}`
                                                        : `1px solid ${theme.palette.divider}`,
                                                    cursor: 'pointer',
                                                    backgroundColor: isSelected
                                                        ? theme.palette.primary.main
                                                        : theme.palette.background.paper,
                                                    color: isSelected ? '#fff' : theme.palette.text.primary,
                                                    transition: 'all 0.2s',
                                                    fontFamily: 'inherit',
                                                    fontSize: 'inherit',
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!isSelected) {
                                                        e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (!isSelected) {
                                                        e.currentTarget.style.backgroundColor = theme.palette.background.paper;
                                                    }
                                                }}
                                            >
                                                {getIconComponent(iconName)}
                                                <span
                                                    style={{
                                                        fontSize: '0.6rem',
                                                        marginTop: '0.25rem',
                                                        lineHeight: 1.2,
                                                        textAlign: 'center',
                                                        color: isSelected ? '#fff' : theme.palette.text.secondary,
                                                    }}
                                                >
                                                    {iconName}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Vista previa */}
                            {selectedIcon && (
                                <div
                                    style={{
                                        marginTop: '1.5rem',
                                        padding: '1rem',
                                        borderRadius: '6px',
                                        backgroundColor: theme.palette.action.hover,
                                    }}
                                >
                                    <h5
                                        style={{
                                            fontSize: '0.875rem',
                                            fontWeight: 500,
                                            marginBottom: '0.5rem',
                                            color: theme.palette.text.secondary,
                                        }}
                                    >
                                        Vista previa:
                                    </h5>
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                        }}
                                    >
                                        {getIconComponent(selectedIcon)}
                                        <span
                                            style={{
                                                fontSize: '1rem',
                                                color: theme.palette.text.primary,
                                            }}
                                        >
                                            {serviceName || 'Nombre del servicio'}
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            fontSize: '0.75rem',
                                            marginTop: '0.5rem',
                                            display: 'block',
                                            color: theme.palette.text.secondary,
                                        }}
                                    >
                                        Icono seleccionado: {selectedIcon}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '0.75rem',
                            padding: '1rem 1.5rem',
                            borderTop: `1px solid ${theme.palette.divider}`,
                            backgroundColor: theme.palette.background.default,
                            borderRadius: '0 0 12px 12px',
                        }}
                    >
                        <button
                            onClick={handleClose}
                            style={{
                                padding: '0.5rem 1.5rem',
                                borderRadius: '6px',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                border: `1px solid ${theme.palette.divider}`,
                                cursor: 'pointer',
                                backgroundColor: 'transparent',
                                color: theme.palette.text.primary,
                                transition: 'background-color 0.2s',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleCreateService}
                            disabled={createServiceMutation.isPending}
                            style={{
                                padding: '0.5rem 1.5rem',
                                borderRadius: '6px',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                border: 'none',
                                cursor: createServiceMutation.isPending ? 'not-allowed' : 'pointer',
                                backgroundColor: theme.palette.primary.main,
                                color: '#fff',
                                opacity: createServiceMutation.isPending ? 0.5 : 1,
                                transition: 'background-color 0.2s',
                            }}
                            onMouseEnter={(e) => {
                                if (!createServiceMutation.isPending) {
                                    e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!createServiceMutation.isPending) {
                                    e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                                }
                            }}
                        >
                            {createServiceMutation.isPending ? 'Creando...' : 'Crear Servicio'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Snackbar personalizado */}
            {snackbar.open && (
                <div
                    style={{
                        position: 'fixed',
                        top: '1rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 99999,
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        boxShadow: theme.shadows[6],
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        minWidth: '300px',
                        justifyContent: 'center',
                        backgroundColor: snackbar.severity === 'success'
                            ? theme.palette.success.light
                            : theme.palette.error.light,
                        color: snackbar.severity === 'success'
                            ? theme.palette.success.dark
                            : theme.palette.error.dark,
                        border: `1px solid ${snackbar.severity === 'success'
                            ? theme.palette.success.main
                            : theme.palette.error.main}`,
                    }}
                >
                    <span>{snackbar.message}</span>
                    <button
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '1.25rem',
                            color: 'inherit',
                            padding: '0 0.25rem',
                        }}
                        onClick={handleCloseSnackbar}
                    >
                        ✕
                    </button>
                </div>
            )}
        </>
    );
};