import {
    Add as AddIcon,
    CalendarToday as CalendarIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    MoreVert as MoreVertIcon,
    LocalOffer as OfferIcon,
    Inventory as PackageIcon,
    Subscriptions as SubscriptionsIcon,
} from "@mui/icons-material";
import {
    Alert,
    Chip,
    Collapse,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    InputAdornment,
    Menu,
    MenuItem,
    Snackbar,
    Tab,
    Tabs,
    TextField,
    Typography,
    useTheme
} from "@mui/material";
import React, { useState } from "react";

import Header from "../../components/Header";
import {
    useOffercreate,
    usePakage,
    usePakagesGet,
    useSubscriptionPakage,
    useSubscriptionsGet,
} from "../../hooks/usePlasAndSubscription";
import type {
    OfferPakageDto,
    Pakagedto,
    PakagesResponse,
    SubscriptionResponse,
    SubsriptionPakage,
} from "../../types/pakage.type";

const PackagesAndSubscriptions: React.FC = () => {
    const theme = useTheme();
    const [activeTab, setActiveTab] = useState(0);
    const {
        data: packages = [],
        isLoading: isLoadingPackages,
        refetch: refetchPackages,
    } = usePakagesGet();
    const {
        data: subscriptions = [],
        isLoading: isLoadingSubscriptions,
        refetch: refetchSubscriptions,
    } = useSubscriptionsGet();
    const dateToISOString = (date: Date): string => {
        return date.toISOString();
    };
    const isoToDateInput = (isoString: string): string => {
        return isoString.split("T")[0];
    };
    const createPackageMutation = usePakage();
    const createOfferMutation = useOffercreate();
    const createSubscriptionMutation = useSubscriptionPakage();
    const [offers, setOffers] = useState<OfferPakageDto[]>([]);
    const [packageDialogOpen, setPackageDialogOpen] = useState(false);
    const [subscriptionDialogOpen, setSubscriptionDialogOpen] = useState(false);
    const [offerDialogOpen, setOfferDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [, setEditingPackage] = useState<PakagesResponse | null>(null);
    const [, setEditingSubscription] = useState<SubscriptionResponse | null>(
        null
    );
    const [, setEditingOffer] = useState<OfferPakageDto | null>(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });
    const [menuAnchor, setMenuAnchor] = useState<{
        element: HTMLElement;
        type: "package" | "subscription" | "offer";
        id: string;
    } | null>(null);
    const [packageForm, setPackageForm] = useState<Pakagedto>({
        name: "",
        description: "",
        credits: 0,
        price: 0,
    });
    const [subscriptionForm, setSubscriptionForm] = useState<SubsriptionPakage>({
        planCode: "",
        name: "",
        price: 0,
        tripsAllowed: 0,
        description: "",
    });
    const [offerForm, setOfferForm] = useState<OfferPakageDto>({
        title: "",
        description: "",
        bonusCredits: 0,
        discountPct: 0,
        validFrom: new Date().toISOString().split("T")[0],
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
        planId: packages[0]?.id || "",
    });
    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        console.log(event);
        setActiveTab(newValue);
    };
    const handleOpenPackageDialog = (pkg?: PakagesResponse) => {
        if (pkg) {
            setEditingPackage(pkg);
            setPackageForm({
                name: pkg.name,
                description: pkg.description,
                credits: pkg.baseCredits,
                price: pkg.basePrice,
            });
        } else {
            setEditingPackage(null);
            setPackageForm({
                name: "",
                description: "",
                credits: 0,
                price: 0,
            });
        }
        setPackageDialogOpen(true);
    };
    const handleOpenSubscriptionDialog = (
        subscription?: SubscriptionResponse
    ) => {
        if (subscription) {
            setEditingSubscription(subscription);
            setSubscriptionForm({
                planCode: subscription.planCode,
                name: subscription.name,
                price: subscription.price,
                tripsAllowed: subscription.tripsAllowed,
                description: subscription.description,
            });
        } else {
            setEditingSubscription(null);
            setSubscriptionForm({
                planCode: `PLAN-${Date.now()}`,
                name: "",
                price: 0,
                tripsAllowed: 0,
                description: "",
            });
        }
        setSubscriptionDialogOpen(true);
    };

    const handleOpenOfferDialog = (offer?: OfferPakageDto) => {
        if (offer) {
            setEditingOffer(offer);
            setOfferForm({
                title: offer.title,
                description: offer.description,
                bonusCredits: offer.bonusCredits,
                discountPct: offer.discountPct,
                validFrom: isoToDateInput(offer.validFrom),
                validTo: isoToDateInput(offer.validTo),
                planId: offer.planId,
            });
        } else {
            setEditingOffer(null);
            setOfferForm({
                title: "",
                description: "",
                bonusCredits: 0,
                discountPct: 0,
                validFrom: isoToDateInput(new Date().toISOString()),
                validTo: isoToDateInput(
                    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                ),
                planId: packages[0]?.id || "",
            });
        }
        setOfferDialogOpen(true);
    };

    const handleSavePackage = () => {
        createPackageMutation.mutate(packageForm, {
            onSuccess: () => {
                showSnackbar("Paquete creado exitosamente", "success");
                setPackageDialogOpen(false);
                refetchPackages();
            },
            onError: () => {
                showSnackbar("Error al crear el paquete", "error");
            },
        });
    };

    const handleSaveSubscription = () => {
        createSubscriptionMutation.mutate(subscriptionForm, {
            onSuccess: () => {
                showSnackbar("Suscripción creada exitosamente", "success");
                setSubscriptionDialogOpen(false);
                refetchSubscriptions();
            },
            onError: () => {
                showSnackbar("Error al crear la suscripción", "error");
            },
        });
    };
    const handleSaveOffer = () => {
        // Convertir las fechas del formato input date a ISO 8601 completo
        const offerData: OfferPakageDto = {
            title: offerForm.title,
            description: offerForm.description,
            bonusCredits: offerForm.bonusCredits,
            discountPct: offerForm.discountPct,
            validFrom: dateToISOString(new Date(offerForm.validFrom)),
            validTo: dateToISOString(new Date(offerForm.validTo + "T23:59:59.999Z")), // Hasta el final del día
            planId: offerForm.planId,
        };

        createOfferMutation.mutate(offerData, {
            onSuccess: () => {
                setOffers([...offers, offerData]);
                showSnackbar("Oferta creada exitosamente", "success");
                setOfferDialogOpen(false);
            },
            onError: () => {
                showSnackbar("Error al crear la oferta", "error");
            },
        });
    };

    const handleDelete = () => {
        if (menuAnchor) {
            if (menuAnchor.type === "package") {
                // En una implementación real, aquí llamarías a la API para eliminar
                showSnackbar(
                    "Funcionalidad de eliminar paquete no implementada",
                    "success"
                );
            } else if (menuAnchor.type === "subscription") {
                // En una implementación real, aquí llamarías a la API para eliminar
                showSnackbar(
                    "Funcionalidad de eliminar suscripción no implementada",
                    "success"
                );
            } else if (menuAnchor.type === "offer") {
                setOffers(offers.filter((o) => o.title !== menuAnchor.id));
                showSnackbar("Oferta eliminada exitosamente", "success");
            }
            setMenuAnchor(null);
            setDeleteDialogOpen(false);
        }
    };

    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbar({ open: true, message, severity });
    };

    const getPackageById = (id: string) => packages.find((p) => p.id === id);

    // Loading states
    if (isLoadingPackages || isLoadingSubscriptions) {
        return (
            <div
                className="flex justify-center items-center min-h-[50vh] p-6"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <Typography>Cargando...</Typography>
            </div>
        );
    }

    return (
        <div
            className="min-h-screen p-6"
            style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
            }}
        >
            {/* Header */}
            <Header />

            {/* Tabs */}
            <div
                className="mb-6 rounded-lg shadow-sm border"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    className="min-h-[60px]"
                >
                    <Tab
                        icon={<PackageIcon />}
                        label="Paquetes"
                        iconPosition="start"
                        className="min-h-[60px]"
                    />
                    <Tab
                        icon={<OfferIcon />}
                        label="Ofertas"
                        iconPosition="start"
                        className="min-h-[60px]"
                    />
                    <Tab
                        icon={<SubscriptionsIcon />}
                        label="Suscripciones"
                        iconPosition="start"
                        className="min-h-[60px]"
                    />
                </Tabs>
            </div>

            {/* Contenido de Paquetes */}
            <Collapse in={activeTab === 0}>
                <div className="mb-6">
                    <button
                        className="flex items-center gap-2 px-4 py-3 rounded-lg mb-4 transition-colors cursor-pointer disabled:opacity-50"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: 'white'
                        }}
                        onClick={() => handleOpenPackageDialog()}
                        disabled={createPackageMutation.isPending}
                    >
                        <AddIcon fontSize="small" />
                        {createPackageMutation.isPending ? "Creando..." : "Crear Paquete"}
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {packages.map((pkg) => (
                            <div key={pkg.id} className="h-full">
                                <div
                                    className="h-full rounded-xl shadow-sm border transition-all duration-300 hover:translate-y-[-4px] hover:shadow-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider
                                    }}
                                >
                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-lg font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                                                    {pkg.name}
                                                </h3>
                                                <div className="flex gap-2 flex-wrap">
                                                    <Chip label="Activo" color="success" size="small" />
                                                    {pkg.hasOffer && (
                                                        <Chip
                                                            label="Oferta Activa"
                                                            color="warning"
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                            <IconButton
                                                onClick={(e) =>
                                                    setMenuAnchor({
                                                        element: e.currentTarget,
                                                        type: "package",
                                                        id: pkg.id,
                                                    })
                                                }
                                                className="cursor-pointer"
                                            >
                                                <MoreVertIcon />
                                            </IconButton>
                                        </div>

                                        <p className="text-sm mb-4" style={{ color: theme.palette.text.secondary }}>
                                            {pkg.description}
                                        </p>

                                        <div className="my-4">
                                            <div className="flex items-baseline gap-2">
                                                {pkg.hasOffer && (
                                                    <span className="text-sm line-through" style={{ color: theme.palette.text.secondary }}>
                                                        ${pkg.basePrice}
                                                    </span>
                                                )}
                                                <span className="text-xl font-semibold" style={{ color: theme.palette.primary.main }}>
                                                    ${pkg.finalPrice}
                                                    <span className="text-sm ml-1" style={{ color: theme.palette.text.secondary }}>
                                                        /mes
                                                    </span>
                                                </span>
                                            </div>
                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                {pkg.finalCredits} créditos
                                            </span>
                                        </div>
                                        <Divider className="my-4" />

                                        <div className="space-y-1">
                                            <div className="text-sm" style={{ color: theme.palette.text.primary }}>
                                                {pkg.baseCredits} créditos base
                                            </div>
                                            <div className="text-sm" style={{ color: theme.palette.text.primary }}>
                                                Soporte incluido
                                            </div>
                                        </div>

                                        <div className="mt-4 flex gap-2">
                                            <button
                                                className="flex items-center gap-2 px-4 py-2 rounded-lg border flex-1 transition-colors cursor-pointer"
                                                style={{
                                                    borderColor: theme.palette.divider,
                                                    color: theme.palette.text.primary,
                                                    backgroundColor: 'transparent'
                                                }}
                                                onClick={() => handleOpenPackageDialog(pkg)}
                                            >
                                                <EditIcon fontSize="small" />
                                                Editar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {packages.length === 0 && (
                        <div
                            className="p-8 text-center rounded-lg border"
                            style={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider
                            }}
                        >
                            <PackageIcon
                                className="text-5xl mb-4"
                                style={{ color: theme.palette.text.secondary }}
                            />
                            <h3 className="text-xl font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                                No hay paquetes
                            </h3>
                            <p style={{ color: theme.palette.text.secondary }}>
                                Comienza creando tu primer paquete
                            </p>
                        </div>
                    )}
                </div>
            </Collapse>

            {/* Contenido de Ofertas */}
            <Collapse in={activeTab === 1}>
                <div>
                    <button
                        className="flex items-center gap-2 px-4 py-3 rounded-lg mb-4 transition-colors cursor-pointer disabled:opacity-50"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: 'white'
                        }}
                        onClick={() => handleOpenOfferDialog()}
                        disabled={packages.length === 0 || createOfferMutation.isPending}
                    >
                        <AddIcon fontSize="small" />
                        {createOfferMutation.isPending ? "Creando..." : "Crear Oferta"}
                    </button>

                    {offers.length === 0 ? (
                        <div
                            className="p-8 text-center rounded-lg border"
                            style={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider
                            }}
                        >
                            <OfferIcon
                                className="text-5xl mb-4"
                                style={{ color: theme.palette.text.secondary }}
                            />
                            <h3 className="text-xl font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                                No hay ofertas
                            </h3>
                            <p style={{ color: theme.palette.text.secondary }}>
                                Comienza creando una nueva oferta
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {offers.map((offer, index) => {
                                const pkg = getPackageById(offer.planId);
                                return (
                                    <div key={index}>
                                        <div
                                            className="rounded-xl shadow-sm border"
                                            style={{
                                                backgroundColor: theme.palette.background.paper,
                                                borderColor: theme.palette.divider
                                            }}
                                        >
                                            <div className="p-6">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="text-lg font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                                                            {offer.title}
                                                        </h3>
                                                        <Chip label="Activa" color="success" size="small" />
                                                    </div>
                                                    <IconButton
                                                        onClick={(e) =>
                                                            setMenuAnchor({
                                                                element: e.currentTarget,
                                                                type: "offer",
                                                                id: offer.title,
                                                            })
                                                        }
                                                        className="cursor-pointer"
                                                    >
                                                        <MoreVertIcon />
                                                    </IconButton>
                                                </div>

                                                <p className="text-sm mb-4" style={{ color: theme.palette.text.secondary }}>
                                                    {offer.description}
                                                </p>

                                                <div className="flex items-center gap-2 mb-2">
                                                    <PackageIcon fontSize="small" style={{ color: theme.palette.text.secondary }} />
                                                    <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                        Paquete: {pkg?.name || "No encontrado"}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                        Descuento: {offer.discountPct}%
                                                    </span>
                                                </div>

                                                {offer.bonusCredits > 0 && (
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                            Créditos extra: {offer.bonusCredits}
                                                        </span>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-2 mb-4">
                                                    <CalendarIcon fontSize="small" style={{ color: theme.palette.text.secondary }} />
                                                    <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                        Válida hasta:{" "}
                                                        {new Date(offer.validTo).toLocaleDateString()}
                                                    </span>
                                                </div>

                                                <div className="flex gap-2">
                                                    <button
                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg border flex-1 transition-colors cursor-pointer"
                                                        style={{
                                                            borderColor: theme.palette.divider,
                                                            color: theme.palette.text.primary,
                                                            backgroundColor: 'transparent'
                                                        }}
                                                        onClick={() => handleOpenOfferDialog(offer)}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                        Editar
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </Collapse>

            {/* Contenido de Suscripciones */}
            <Collapse in={activeTab === 2}>
                <div>
                    <button
                        className="flex items-center gap-2 px-4 py-3 rounded-lg mb-4 transition-colors cursor-pointer disabled:opacity-50"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: 'white'
                        }}
                        onClick={() => handleOpenSubscriptionDialog()}
                        disabled={
                            packages.length === 0 || createSubscriptionMutation.isPending
                        }
                    >
                        <AddIcon fontSize="small" />
                        {createSubscriptionMutation.isPending
                            ? "Creando..."
                            : "Crear Suscripción"}
                    </button>

                    {subscriptions.length === 0 ? (
                        <div
                            className="p-8 text-center rounded-lg border"
                            style={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider
                            }}
                        >
                            <SubscriptionsIcon
                                className="text-5xl mb-4"
                                style={{ color: theme.palette.text.secondary }}
                            />
                            <h3 className="text-xl font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                                No hay suscripciones
                            </h3>
                            <p style={{ color: theme.palette.text.secondary }}>
                                Comienza creando una nueva suscripción
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {subscriptions.map((subscription) => (
                                <div key={subscription.id}>
                                    <div
                                        className="rounded-xl shadow-sm border"
                                        style={{
                                            backgroundColor: theme.palette.background.paper,
                                            borderColor: theme.palette.divider
                                        }}
                                    >
                                        <div className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="text-lg font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                                                        {subscription.name}
                                                    </h3>
                                                    <div className="flex gap-2 flex-wrap">
                                                        <Chip label="Activa" color="success" size="small" />
                                                        {subscription.popular && (
                                                            <Chip
                                                                label="Popular"
                                                                color="primary"
                                                                size="small"
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                                <IconButton
                                                    onClick={(e) =>
                                                        setMenuAnchor({
                                                            element: e.currentTarget,
                                                            type: "subscription",
                                                            id: subscription.id.toString(),
                                                        })
                                                    }
                                                    className="cursor-pointer"
                                                >
                                                    <MoreVertIcon />
                                                </IconButton>
                                            </div>

                                            <p className="text-sm mb-4" style={{ color: theme.palette.text.secondary }}>
                                                {subscription.description}
                                            </p>

                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                    Código: {subscription.planCode}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                    Viajes permitidos: {subscription.tripsAllowed}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="text-lg font-semibold" style={{ color: theme.palette.primary.main }}>
                                                    S/ {subscription.price}
                                                </span>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    className="flex items-center gap-2 px-4 py-2 rounded-lg border flex-1 transition-colors cursor-pointer"
                                                    style={{
                                                        borderColor: theme.palette.divider,
                                                        color: theme.palette.text.primary,
                                                        backgroundColor: 'transparent'
                                                    }}
                                                    onClick={() =>
                                                        handleOpenSubscriptionDialog(subscription)
                                                    }
                                                >
                                                    <EditIcon fontSize="small" />
                                                    Editar
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Collapse>

            {/* Diálogos Mejorados */}
            {/* Modal de Paquete */}
            <Dialog
                open={packageDialogOpen}
                onClose={() => setPackageDialogOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    className: "rounded-2xl"
                }}
            >
                <DialogTitle className="border-b p-6">
                    <div className="flex items-center gap-3">
                        <PackageIcon className="text-blue-600" />
                        <h2 className="text-xl font-semibold">Crear Nuevo Paquete</h2>
                    </div>
                </DialogTitle>
                <DialogContent className="p-6">
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Nombre del Paquete</label>
                                <TextField
                                    fullWidth
                                    placeholder="Ej: Paquete Básico"
                                    value={packageForm.name}
                                    onChange={(e) =>
                                        setPackageForm({ ...packageForm, name: e.target.value })
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Precio</label>
                                <TextField
                                    type="number"
                                    fullWidth
                                    placeholder="0.00"
                                    value={packageForm.price}
                                    onChange={(e) =>
                                        setPackageForm({
                                            ...packageForm,
                                            price: parseFloat(e.target.value),
                                        })
                                    }
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">$</InputAdornment>
                                        ),
                                    }}
                                />
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Descripción</label>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Describe los beneficios y características del paquete..."
                                value={packageForm.description}
                                onChange={(e) =>
                                    setPackageForm({
                                        ...packageForm,
                                        description: e.target.value,
                                    })
                                }
                            />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Créditos Incluidos</label>
                                <TextField
                                    type="number"
                                    fullWidth
                                    placeholder="0"
                                    value={packageForm.credits}
                                    onChange={(e) =>
                                        setPackageForm({
                                            ...packageForm,
                                            credits: parseInt(e.target.value),
                                        })
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="p-6 border-t gap-3">
                    <button
                        className="px-6 py-2 rounded-lg border transition-colors cursor-pointer hover:bg-gray-50"
                        style={{
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                            backgroundColor: 'transparent'
                        }}
                        onClick={() => setPackageDialogOpen(false)}
                    >
                        Cancelar
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 hover:bg-blue-700"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: 'white'
                        }}
                        onClick={handleSavePackage}
                        disabled={createPackageMutation.isPending}
                    >
                        <AddIcon fontSize="small" />
                        {createPackageMutation.isPending ? "Creando..." : "Crear Paquete"}
                    </button>
                </DialogActions>
            </Dialog>

            {/* Modal de Oferta */}
            <Dialog
                open={offerDialogOpen}
                onClose={() => setOfferDialogOpen(false)}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    className: "rounded-2xl"
                }}
            >
                <DialogTitle className="border-b p-6">
                    <div className="flex items-center gap-3">
                        <OfferIcon className="text-orange-600" />
                        <h2 className="text-xl font-semibold">Crear Nueva Oferta</h2>
                    </div>
                </DialogTitle>
                <DialogContent className="p-6">
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Paquete</label>
                                <TextField
                                    select
                                    fullWidth
                                    value={offerForm.planId}
                                    onChange={(e) =>
                                        setOfferForm({ ...offerForm, planId: e.target.value })
                                    }
                                >
                                    {packages.map((pkg) => (
                                        <MenuItem key={pkg.id} value={pkg.id}>
                                            {pkg.name} - ${pkg.basePrice}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Título de la Oferta</label>
                                <TextField
                                    fullWidth
                                    placeholder="Ej: Oferta Especial de Verano"
                                    value={offerForm.title}
                                    onChange={(e) =>
                                        setOfferForm({ ...offerForm, title: e.target.value })
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Descripción</label>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                placeholder="Describe los beneficios de esta oferta especial..."
                                value={offerForm.description}
                                onChange={(e) =>
                                    setOfferForm({ ...offerForm, description: e.target.value })
                                }
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Descuento (%)</label>
                                <TextField
                                    type="number"
                                    fullWidth
                                    placeholder="0"
                                    value={offerForm.discountPct}
                                    onChange={(e) =>
                                        setOfferForm({
                                            ...offerForm,
                                            discountPct: parseFloat(e.target.value),
                                        })
                                    }
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">%</InputAdornment>
                                        ),
                                    }}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Créditos Extra</label>
                                <TextField
                                    type="number"
                                    fullWidth
                                    placeholder="0"
                                    value={offerForm.bonusCredits}
                                    onChange={(e) =>
                                        setOfferForm({
                                            ...offerForm,
                                            bonusCredits: parseInt(e.target.value),
                                        })
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Fecha de Inicio</label>
                                <TextField
                                    type="date"
                                    fullWidth
                                    value={offerForm.validFrom}
                                    onChange={(e) =>
                                        setOfferForm({ ...offerForm, validFrom: e.target.value })
                                    }
                                    InputLabelProps={{ shrink: true }}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Fecha de Fin</label>
                                <TextField
                                    type="date"
                                    fullWidth
                                    value={offerForm.validTo}
                                    onChange={(e) =>
                                        setOfferForm({ ...offerForm, validTo: e.target.value })
                                    }
                                    InputLabelProps={{ shrink: true }}
                                />
                            </div>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="p-6 border-t gap-3">
                    <button
                        className="px-6 py-2 rounded-lg border transition-colors cursor-pointer hover:bg-gray-50"
                        style={{
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                            backgroundColor: 'transparent'
                        }}
                        onClick={() => setOfferDialogOpen(false)}
                    >
                        Cancelar
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 hover:bg-blue-700"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: 'white'
                        }}
                        onClick={handleSaveOffer}
                        disabled={createOfferMutation.isPending}
                    >
                        <AddIcon fontSize="small" />
                        {createOfferMutation.isPending ? "Creando..." : "Crear Oferta"}
                    </button>
                </DialogActions>
            </Dialog>

            {/* Modal de Suscripción */}
            <Dialog
                open={subscriptionDialogOpen}
                onClose={() => setSubscriptionDialogOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    className: "rounded-2xl"
                }}
            >
                <DialogTitle className="border-b p-6">
                    <div className="flex items-center gap-3">
                        <SubscriptionsIcon className="text-green-600" />
                        <h2 className="text-xl font-semibold">Crear Nueva Suscripción</h2>
                    </div>
                </DialogTitle>
                <DialogContent className="p-6">
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Código del Plan</label>
                                <TextField
                                    fullWidth
                                    placeholder="Ej: PLAN-BASICO-001"
                                    value={subscriptionForm.planCode}
                                    onChange={(e) =>
                                        setSubscriptionForm({
                                            ...subscriptionForm,
                                            planCode: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Nombre</label>
                                <TextField
                                    fullWidth
                                    placeholder="Ej: Suscripción Básica"
                                    value={subscriptionForm.name}
                                    onChange={(e) =>
                                        setSubscriptionForm({
                                            ...subscriptionForm,
                                            name: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Descripción</label>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                placeholder="Describe los beneficios de esta suscripción..."
                                value={subscriptionForm.description}
                                onChange={(e) =>
                                    setSubscriptionForm({
                                        ...subscriptionForm,
                                        description: e.target.value,
                                    })
                                }
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Precio Mensual</label>
                                <TextField
                                    type="number"
                                    fullWidth
                                    placeholder="0.00"
                                    value={subscriptionForm.price}
                                    onChange={(e) =>
                                        setSubscriptionForm({
                                            ...subscriptionForm,
                                            price: parseFloat(e.target.value),
                                        })
                                    }
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">$</InputAdornment>
                                        ),
                                    }}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Viajes Permitidos</label>
                                <TextField
                                    type="number"
                                    fullWidth
                                    placeholder="0"
                                    value={subscriptionForm.tripsAllowed}
                                    onChange={(e) =>
                                        setSubscriptionForm({
                                            ...subscriptionForm,
                                            tripsAllowed: parseInt(e.target.value),
                                        })
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="p-6 border-t gap-3">
                    <button
                        className="px-6 py-2 rounded-lg border transition-colors cursor-pointer hover:bg-gray-50"
                        style={{
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                            backgroundColor: 'transparent'
                        }}
                        onClick={() => setSubscriptionDialogOpen(false)}
                    >
                        Cancelar
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 hover:bg-blue-700"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: 'white'
                        }}
                        onClick={handleSaveSubscription}
                        disabled={createSubscriptionMutation.isPending}
                    >
                        <AddIcon fontSize="small" />
                        {createSubscriptionMutation.isPending ? "Creando..." : "Crear Suscripción"}
                    </button>
                </DialogActions>
            </Dialog>

            {/* Modal de Eliminación */}
            <Dialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    className: "rounded-2xl"
                }}
            >
                <DialogTitle className="border-b p-6">
                    <div className="flex items-center gap-3">
                        <DeleteIcon className="text-red-600" />
                        <h2 className="text-xl font-semibold">Confirmar Eliminación</h2>
                    </div>
                </DialogTitle>
                <DialogContent className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <DeleteIcon className="text-red-600" />
                        </div>
                        <div>
                            <Typography variant="body1" className="font-medium mb-1">
                                ¿Estás seguro de que quieres eliminar este {menuAnchor?.type === "package"
                                    ? "paquete"
                                    : menuAnchor?.type === "subscription"
                                        ? "suscripción"
                                        : "oferta"}?
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Esta acción no se puede deshacer y se perderán todos los datos asociados.
                            </Typography>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="p-6 border-t gap-3">
                    <button
                        className="px-6 py-2 rounded-lg border transition-colors cursor-pointer hover:bg-gray-50 flex-1"
                        style={{
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                            backgroundColor: 'transparent'
                        }}
                        onClick={() => setDeleteDialogOpen(false)}
                    >
                        Cancelar
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-2 rounded-lg transition-colors cursor-pointer flex-1 hover:bg-red-700"
                        style={{
                            backgroundColor: theme.palette.error.main,
                            color: 'white'
                        }}
                        onClick={handleDelete}
                    >
                        <DeleteIcon fontSize="small" />
                        Eliminar
                    </button>
                </DialogActions>
            </Dialog>

            {/* Menú contextual y diálogo de eliminación (se mantienen igual) */}
            <Menu
                anchorEl={menuAnchor?.element}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
            >
                <MenuItem
                    onClick={() => {
                        if (menuAnchor?.type === "package") {
                            const pkg = packages.find((p) => p.id === menuAnchor.id);
                            if (pkg) handleOpenPackageDialog(pkg);
                        } else if (menuAnchor?.type === "subscription") {
                            const subscription = subscriptions.find(
                                (s) => s.id === parseInt(menuAnchor.id)
                            );
                            if (subscription) handleOpenSubscriptionDialog(subscription);
                        } else if (menuAnchor?.type === "offer") {
                            const offer = offers.find((o) => o.title === menuAnchor.id);
                            if (offer) handleOpenOfferDialog(offer);
                        }
                        setMenuAnchor(null);
                    }}
                >
                    <EditIcon fontSize="small" sx={{ mr: 1 }} />
                    Editar
                </MenuItem>
                <MenuItem onClick={() => setDeleteDialogOpen(true)}>
                    <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                    Eliminar
                </MenuItem>
            </Menu>

            {/* Snackbar para notificaciones */}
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
        </div>
    );
};

export default PackagesAndSubscriptions;