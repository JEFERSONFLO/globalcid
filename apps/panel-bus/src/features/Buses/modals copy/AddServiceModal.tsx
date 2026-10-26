// components/AddServiceModal.tsx
import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Info, Plus, X } from 'lucide-react';

import { getServiceIcon } from '../../../utils/icons';
import { useAssignService, useServices } from '../hook/useBuses';
import type { ListServiceResponse } from '../services/buses.service';
import type { Bus } from '../types/Bus.type';
import type { AssignServiceData, ServiceData } from '../types/Route.type';
import { CreateServiceModal } from './CreateServiceModal';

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
    const [selectedServices, setSelectedServices] = useState<ListServiceResponse[]>([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
    const [createServiceModalOpen, setCreateServiceModalOpen] = useState(false);

    const { data: services = [], error: servicesError } = useServices();
    const assignServicesMutation = useAssignService();
    /*     const createServiceMutation = useCreateService(); */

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

    useEffect(() => {
        if (!snackbar.open) return;
        const timer = window.setTimeout(handleCloseSnackbar, 6000);
        return () => window.clearTimeout(timer);
    }, [snackbar.open, snackbar.message]);

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) handleClose();
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="assign-services-title"
                        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-900"
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') handleClose();
                        }}
                    >
                        <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
                            <h2 id="assign-services-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                                Asignar Servicios al Vehículo - {selectedBus?.plate}
                            </h2>
                            <button
                                type="button"
                                aria-label="Cerrar ventana de asignación"
                                onClick={handleClose}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-slate-800"
                            >
                                <X aria-hidden="true" className="h-5 w-5" />
                            </button>
                        </header>

                        <div className="min-h-0 flex-1 overflow-y-auto p-5">
                            {selectedServices.length > 0 && (
                                <div role="status" className="mb-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                                    <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
                                    {selectedServices.length} servicio(s) seleccionado(s)
                                </div>
                            )}

                            <div className="mb-6 flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setCreateServiceModalOpen(true)}
                                    className="inline-flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300 dark:hover:bg-blue-950"
                                >
                                    <Plus aria-hidden="true" className="h-4 w-4" />
                                    Crear Servicio Nuevo
                                </button>
                            </div>

                            {selectedServices.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">Servicios a asignar:</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedServices.map((service) => (
                                            <button
                                                key={service.id}
                                                type="button"
                                                onClick={() => handleServiceToggle(service)}
                                                aria-label={`Quitar ${service.name}`}
                                                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                                            >
                                                {service.name}
                                                <X aria-hidden="true" className="h-3.5 w-3.5" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Servicios Globales Disponibles</h3>
                            {servicesError && (
                                <div role="alert" className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                                    <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                                    Error al cargar los servicios
                                </div>
                            )}
                            {services.length === 0 && !servicesError && (
                                <div role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-950/40 dark:text-blue-200">
                                    <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
                                    No hay servicios disponibles. Crea uno nuevo.
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {services.map((service) => {
                                    const isSelected = selectedServices.some((item) => item.id === service.id);
                                    return (
                                        <button
                                            key={service.id}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => handleServiceToggle(service)}
                                            className={`flex min-h-16 items-center gap-3 rounded-lg border-2 px-4 py-3 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                                                isSelected
                                                    ? 'border-blue-600 bg-blue-600 text-white'
                                                    : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                                            }`}
                                        >
                                            <span aria-hidden="true" className="shrink-0">{getServiceIcon(service.icon, 20)}</span>
                                            <span className="flex-1">{service.name}</span>
                                            {isSelected && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-700">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleAssignServices}
                                disabled={selectedServices.length === 0}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {`Asignar ${selectedServices.length} Servicio(s)`}
                            </button>
                        </footer>
                    </section>
                </div>
            )}

            <CreateServiceModal
                open={createServiceModalOpen}
                onClose={() => setCreateServiceModalOpen(false)}
            />

            {snackbar.open && (
                <div role="status" className="fixed left-1/2 top-5 z-[70] w-[min(90vw,28rem)] -translate-x-1/2">
                    <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-xl ${
                        snackbar.severity === 'success'
                            ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200'
                            : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200'
                    }`}>
                        {snackbar.severity === 'success'
                            ? <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                            : <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />}
                        <span className="flex-1 text-sm">{snackbar.message}</span>
                        <button
                            type="button"
                            aria-label="Cerrar notificación"
                            onClick={handleCloseSnackbar}
                            className="rounded p-1 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-current"
                        >
                            <X aria-hidden="true" className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};
