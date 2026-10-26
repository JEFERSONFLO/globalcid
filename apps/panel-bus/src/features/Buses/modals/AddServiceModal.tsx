// components/AddServiceModal.tsx
import { useTheme } from "@mui/material";
import { getServiceIcon } from '../../../utils/icons';
import { useAssignService, useServices } from '../hook/useBuses';
import type { ListServiceResponse } from '../services/buses.service';
import type { Bus } from "../types/Bus.type";
import type { AssignServiceData, ServiceData } from '../types/Route.type';
import { CreateServiceModal } from './CreateServiceModal';
import React, { useState } from 'react';

interface AddServiceModalProps {
    open: boolean;
    onClose: () => void;
    selectedBus: Bus | null;
}

export const AddServiceModal: React.FC<AddServiceModalProps> = ({
    open,
    onClose,
    selectedBus,
}) => {
    const theme = useTheme();
    const [selectedServices, setSelectedServices] = useState<ListServiceResponse[]>([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
    const [createServiceModalOpen, setCreateServiceModalOpen] = useState(false);

    const { data: services = [], error: servicesError } = useServices();
    const assignServicesMutation = useAssignService();

    const handleServiceToggle = (service: ListServiceResponse) => {
        setSelectedServices(prev =>
            prev.some(s => s.id === service.id)
                ? prev.filter(s => s.id !== service.id)
                : [...prev, service]
        );
    };

    const handleAssignServices = () => {
        if (!selectedBus || selectedServices.length === 0) return;

        const servicesToAssign: ServiceData[] = selectedServices.map(s => ({ serviceId: s.id }));

        const assignData: AssignServiceData = {
            idBus: selectedBus.id,
            services: servicesToAssign,
        };

        assignServicesMutation.mutate(assignData, {
            onSuccess: () => {
                setSnackbar({ open: true, message: 'Servicios asignados correctamente', severity: 'success' });
                setSelectedServices([]);
                onClose();
            },
            onError: () => {
                setSnackbar({ open: true, message: 'Error al asignar servicios', severity: 'error' });
            }
        });
    };

    const handleClose = () => {
        setSelectedServices([]);
        onClose();
    };

    const handleCloseSnackbar = () => setSnackbar(prev => ({ ...prev, open: false }));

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
                            Asignar Servicios al Vehículo - {selectedBus?.plate}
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
                        {/* Alert de selección */}
                        {selectedServices.length > 0 && (
                            <div
                                style={{
                                    padding: '0.75rem 1rem',
                                    borderRadius: '6px',
                                    marginBottom: '1rem',
                                    backgroundColor: theme.palette.info.light,
                                    color: theme.palette.info.dark,
                                    border: `1px solid ${theme.palette.info.main}`,
                                }}
                            >
                                {selectedServices.length} servicio(s) seleccionado(s)
                            </div>
                        )}

                        {/* Botón Crear Servicio */}
                        <div
                            style={{
                                marginBottom: '1.5rem',
                                display: 'flex',
                                justifyContent: 'flex-end',
                            }}
                        >
                            <button
                                onClick={() => setCreateServiceModalOpen(true)}
                                style={{
                                    padding: '0.5rem 1.5rem',
                                    borderRadius: '6px',
                                    fontWeight: 500,
                                    fontSize: '0.875rem',
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    cursor: 'pointer',
                                    backgroundColor: 'transparent',
                                    color: theme.palette.primary.main,
                                    transition: 'all 0.2s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                                    e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.color = theme.palette.primary.main;
                                }}
                            >
                                Crear Servicio Nuevo
                            </button>
                        </div>

                        {/* Servicios seleccionados */}
                        {selectedServices.length > 0 && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4
                                    style={{
                                        fontSize: '0.875rem',
                                        fontWeight: 500,
                                        marginBottom: '0.5rem',
                                        color: theme.palette.text.secondary,
                                    }}
                                >
                                    Servicios a asignar:
                                </h4>
                                <div
                                    style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '0.5rem',
                                    }}
                                >
                                    {selectedServices.map(service => (
                                        <div
                                            key={service.id}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '16px',
                                                backgroundColor: theme.palette.primary.main,
                                                color: '#fff',
                                                fontSize: '0.875rem',
                                            }}
                                        >
                                            <span>{service.name}</span>
                                            <button
                                                onClick={() => handleServiceToggle(service)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    color: '#fff',
                                                    cursor: 'pointer',
                                                    fontSize: '1rem',
                                                    padding: '0 0.25rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Servicios disponibles */}
                        <div style={{ marginTop: '1rem' }}>
                            <h4
                                style={{
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                    marginBottom: '0.75rem',
                                    color: theme.palette.text.primary,
                                }}
                            >
                                Servicios Globales Disponibles
                            </h4>

                            {servicesError && (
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
                                    Error al cargar los servicios
                                </div>
                            )}

                            {services.length === 0 && !servicesError && (
                                <div
                                    style={{
                                        padding: '0.75rem 1rem',
                                        borderRadius: '6px',
                                        marginBottom: '0.75rem',
                                        backgroundColor: theme.palette.info.light,
                                        color: theme.palette.info.dark,
                                        border: `1px solid ${theme.palette.info.main}`,
                                    }}
                                >
                                    No hay servicios disponibles. Crea uno nuevo.
                                </div>
                            )}

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                                    gap: '0.75rem',
                                }}
                            >
                                {services.map(service => {
                                    const isSelected = selectedServices.some(s => s.id === service.id);
                                    return (
                                        <button
                                            key={service.id}
                                            onClick={() => handleServiceToggle(service)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                padding: '0.75rem 1rem',
                                                borderRadius: '8px',
                                                border: isSelected
                                                    ? `2px solid ${theme.palette.primary.main}`
                                                    : `1px solid ${theme.palette.divider}`,
                                                cursor: 'pointer',
                                                backgroundColor: isSelected
                                                    ? theme.palette.primary.main
                                                    : theme.palette.background.paper,
                                                color: isSelected
                                                    ? '#fff'
                                                    : theme.palette.text.primary,
                                                transition: 'all 0.2s',
                                                textAlign: 'left',
                                                width: '100%',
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
                                            {getServiceIcon(service.icon, 20)}
                                            <span
                                                style={{
                                                    fontWeight: isSelected ? 600 : 400,
                                                    fontSize: '0.875rem',
                                                }}
                                            >
                                                {service.name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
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
                            onClick={handleAssignServices}
                            disabled={selectedServices.length === 0 || assignServicesMutation.isPending}
                            style={{
                                padding: '0.5rem 1.5rem',
                                borderRadius: '6px',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                border: 'none',
                                cursor: selectedServices.length === 0 || assignServicesMutation.isPending
                                    ? 'not-allowed'
                                    : 'pointer',
                                backgroundColor: theme.palette.primary.main,
                                color: '#fff',
                                opacity: selectedServices.length === 0 || assignServicesMutation.isPending
                                    ? 0.5
                                    : 1,
                                transition: 'background-color 0.2s',
                            }}
                            onMouseEnter={(e) => {
                                if (selectedServices.length > 0 && !assignServicesMutation.isPending) {
                                    e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (selectedServices.length > 0 && !assignServicesMutation.isPending) {
                                    e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                                }
                            }}
                        >
                            {assignServicesMutation.isPending
                                ? 'Asignando...'
                                : `Asignar ${selectedServices.length} Servicio(s)`}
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

            <CreateServiceModal
                open={createServiceModalOpen}
                onClose={() => setCreateServiceModalOpen(false)}
            />
        </>
    );
};