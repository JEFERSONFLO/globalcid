import { Add as AddIcon } from "@mui/icons-material";
import {
    Box,
    Button,
    Card,
    CardContent,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Switch,
    TextField,
    Typography,
    Select,
    MenuItem,
    InputLabel,
    FormControl,
    useTheme,
    Snackbar,
    Alert,
} from "@mui/material";
import { useState } from "react";
import type { Plan, Status } from "../../../../components/bus-rental/interfaces/pricing.interface";

import {
    useCreatePlanDto,
    useDeletePlan,
    usePricing,
    useUpdatePlanCompaies,
} from "../../../../components/bus-rental/hook/usePricing";

import { PlanCard } from "../../components/PlanCard/PlanCard";
import type { Types } from "../../../companies/companyAdd/types/types";
import type { BillingType, DataPlanDTO } from "../../../../components/bus-rental/services/Pricing.service";

// Se extiende el tipo Plan en caso la API también retorne commissionRate
interface PlanWithCommission extends Plan {
    commissionRate?: number;
}

const BusRentalSystem = () => {
    const [openPlanDialog, setOpenPlanDialog] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<PlanWithCommission | null>(
        null
    );
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
    const { data: plans = [], isLoading, error } = usePricing();
    const theme = useTheme();

    const createPlanMutation = useCreatePlanDto();
    const updatePlanMutation = useUpdatePlanCompaies();
    const deletePlanMutation = useDeletePlan();

    // 🔥 EXACTO igual al DTO
    const [formData, setFormData] = useState<DataPlanDTO>({
        name: "",
        maxVehicles: 0,
        unlimitedVehicles: false,
        cost: 0,
        hasMonthly: true,
        description: "",
        hasAnnual: true,
        discount: 0,
        commissionRate: 0,
        type: "EMPRESA",
        billingType: " SUBSCRIPTION"
    });

    const handleOpenPlanDialog = (plan: PlanWithCommission | null = null) => {
        setSelectedPlan(plan);

        if (plan) {
            setFormData({
                name: plan.name,
                maxVehicles: plan.maxVehicles ?? 0,
                unlimitedVehicles: plan.unlimitedVehicles,
                cost: plan.cost,
                hasMonthly: plan.hasMonthly,
                description: plan.description,
                hasAnnual: plan.hasAnnual,
                discount: plan.discount,
                commissionRate: plan.commissionRate ?? 0,
                type: plan.type ?? "EMPRESA",
                billingType: plan.billingType ?? " SUBSCRIPTION"
            });
        } else {
            setFormData({
                name: "",
                maxVehicles: 0,
                unlimitedVehicles: false,
                cost: 0,
                hasMonthly: true,
                description: "",
                hasAnnual: true,
                discount: 0,
                commissionRate: 0,
                type: "EMPRESA",
                billingType: " SUBSCRIPTION"
            });
        }

        setOpenPlanDialog(true);
    };

    const handleClosePlanDialog = () => {
        setOpenPlanDialog(false);
        setSelectedPlan(null);
    };

    const handleSubmit = () => {
        if (selectedPlan) {
            updatePlanMutation.mutate(
                { id: selectedPlan.id, data: formData },
                {
                    onSuccess: () => {
                        setSnackbar({
                            open: true,
                            message: "Plan actualizado correctamente",
                            severity: "success",
                        });
                        handleClosePlanDialog();
                    },
                    onError: () => {
                        setSnackbar({
                            open: true,
                            message: "Error al actualizar el plan",
                            severity: "error",
                        });
                    },
                }
            );
        } else {
            createPlanMutation.mutate(formData, {
                onSuccess: () => {
                    setSnackbar({
                        open: true,
                        message: "Plan creado correctamente",
                        severity: "success",
                    });
                    handleClosePlanDialog();
                },
                onError: () => {
                    setSnackbar({
                        open: true,
                        message: "Error al crear el plan",
                        severity: "error",
                    });
                },
            });
        }
    };


    const handleDeletePlan = (id: string, status: Status) => {
        const actionText = status === "Active" ? "eliminar" : "activar";

        if (!confirm(`¿Seguro que deseas ${actionText} este plan?`)) return;

        deletePlanMutation.mutate(id, {
            onSuccess: () => {
                setSnackbar({
                    open: true,
                    message:
                        status === "Active"
                            ? "Plan eliminado correctamente"
                            : "Plan activado correctamente",
                    severity: "success",
                });
            },
            onError: () => {
                setSnackbar({
                    open: true,
                    message:
                        status === "Active"
                            ? "Error al eliminar el plan"
                            : "Error al activar el plan",
                    severity: "error",
                });
            },
        });
    };


    if (isLoading) {
        return (
            <div className="p-6">
                <Typography>Cargando planes...</Typography>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <Typography color="error">Error al cargar los planes</Typography>
            </div>
        );
    }

    return (
        <>
            <Box
                sx={{
                    p: 4,
                    backgroundColor: theme.palette.background.default,
                    minHeight: "100vh",
                }}
            >
                <div className="space-y-8">
                    <div>
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>
                            Planes de Servicios Corporativos
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Gestiona los planes disponibles para empresas de transporte.
                        </Typography>
                    </div>

                    <Card sx={{ borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                Planes y Precios
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Configura precios, límites y opciones de pago.
                            </Typography>
                        </CardContent>
                    </Card>

                    <div className="flex items-center justify-between pt-2">
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Lista de Planes Disponibles
                        </Typography>

                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenPlanDialog()}
                            sx={{ textTransform: "none", fontWeight: 500 }}
                        >
                            Nuevo Plan
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {plans.map((plan) => (
                            <PlanCard key={plan.id} plan={plan} onEdit={handleOpenPlanDialog}
                                onDelete={handleDeletePlan}
                            />
                        ))}
                    </div>

                    {/* DIALOG */}
                    <Dialog
                        open={openPlanDialog}
                        onClose={handleClosePlanDialog}
                        maxWidth="sm"
                        fullWidth
                    >
                        <DialogTitle sx={{ fontWeight: 700 }}>
                            {selectedPlan ? "Editar Plan" : "Nuevo Plan"}
                        </DialogTitle>

                        <DialogContent sx={{ mt: 1 }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                                Información del Plan
                            </Typography>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* TYPE */}
                                <FormControl size="small" fullWidth>
                                    <InputLabel>Tipo de Plan</InputLabel>
                                    <Select
                                        label="Tipo de Plan"
                                        value={formData.type}
                                        onChange={(e) =>
                                            setFormData({ ...formData, type: e.target.value as Types })
                                        }
                                    >
                                        <MenuItem value="EMPRESA">EMPRESA</MenuItem>
                                        <MenuItem value="INDEPENDIENTE">INDEPENDIENTE</MenuItem>
                                    </Select>
                                </FormControl>
                                <FormControl size="small" fullWidth>
                                    <InputLabel>Tipo de facturación</InputLabel>
                                    <Select
                                        label="Tipo de facturación"
                                        value={formData.billingType}
                                        onChange={(e) =>
                                            setFormData({ ...formData, billingType: e.target.value as BillingType })
                                        }
                                    >
                                        <MenuItem value="SUBSCRIPTION">SUBSCRIPTION</MenuItem>
                                        <MenuItem value="COMMISSION">COMMISSION</MenuItem>
                                    </Select>
                                </FormControl>
                                {/* NOMBRE */}
                                <TextField
                                    label="Nombre del Plan"
                                    fullWidth
                                    size="small"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                />

                                {/* COSTO */}
                                <TextField
                                    label="Precio Mensual"
                                    type="number"
                                    size="small"
                                    fullWidth
                                    value={formData.cost}
                                    onChange={(e) =>
                                        setFormData({ ...formData, cost: Number(e.target.value) })
                                    }
                                />

                                {/* DESCRIPCIÓN */}
                                <TextField
                                    label="Descripción"
                                    fullWidth
                                    size="small"
                                    multiline
                                    rows={3}
                                    className="sm:col-span-2"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                />

                                {/* DESCUENTO */}
                                <TextField
                                    label="Descuento (%)"
                                    type="number"
                                    size="small"
                                    fullWidth
                                    value={formData.discount}
                                    onChange={(e) =>
                                        setFormData({ ...formData, discount: Number(e.target.value) })
                                    }
                                />

                                {/* MAX VEHICLES */}
                                <TextField
                                    label="Límite de Vehículos"
                                    type="number"
                                    size="small"
                                    fullWidth
                                    disabled={formData.unlimitedVehicles}
                                    value={formData.maxVehicles}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            maxVehicles: Number(e.target.value),
                                        })
                                    }
                                />

                                {/* COMISIÓN */}
                                <TextField
                                    label="Comisión (%)"
                                    type="number"
                                    size="small"
                                    fullWidth
                                    value={formData.commissionRate}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            commissionRate: Number(e.target.value),
                                        })
                                    }
                                />
                            </div>

                            {/* SWITCHES */}
                            <div className="mt-6 space-y-3">
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={formData.unlimitedVehicles}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    unlimitedVehicles: e.target.checked,
                                                })
                                            }
                                        />
                                    }
                                    label="Vehículos Ilimitados"
                                />

                                <div className="grid grid-cols-2 gap-2">
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={formData.hasMonthly}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        hasMonthly: e.target.checked,
                                                    })
                                                }
                                            />
                                        }
                                        label="Pago Mensual"
                                    />

                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={formData.hasAnnual}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        hasAnnual: e.target.checked,
                                                    })
                                                }
                                            />
                                        }
                                        label="Pago Anual"
                                    />
                                </div>
                            </div>
                        </DialogContent>

                        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
                            <Button onClick={handleClosePlanDialog}>Cancelar</Button>

                            <Button
                                variant="contained"
                                onClick={handleSubmit}
                                disabled={createPlanMutation.isPending}
                                sx={{ textTransform: "none" }}
                            >
                                {createPlanMutation.isPending
                                    ? "Guardando..."
                                    : selectedPlan
                                        ? "Actualizar"
                                        : "Crear Plan"}
                            </Button>
                        </DialogActions>
                    </Dialog>
                </div>
            </Box>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default BusRentalSystem;
