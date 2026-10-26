import {
    Business as BusinessIcon,
    Close as CloseIcon,
    Description as DescriptionIcon,
    Edit as EditIcon,
    Email as EmailIcon,
    Language as LanguageIcon,
    LocationOn as LocationIcon,
    Phone as PhoneIcon,
    Save as SaveIcon,
} from "@mui/icons-material";
import { Alert, CircularProgress, Snackbar, useTheme } from "@mui/material";
import React, { useState, useEffect } from "react";

import { HeaderSection } from "../../../ui/HeaderSection";
import { useCompany, useUpdateCompany } from "../hook/useCompany";
import type {
    CompanyResponse,
    PublicData,
    UpdateDto,
} from "../services/company.service";
import Logo from "../components/logo";
import { useMe } from "../../../hooks/useUsersMe";
import { usePermissions } from "../../../helpers/usePermissions";

const CompanyPage = () => {
    const theme = useTheme();
    const { data: company, isLoading, error } = useCompany();
    const updateCompanyMutation = useUpdateCompany();
    const { data: me } = useMe();
    const { permissions } = usePermissions();
    const canEditCompany = me?.role?.name === "ADMIN" || permissions.has("update_company");

    const [isEditingText, setIsEditingText] = useState(false);
    const [companyForm, setCompanyForm] = useState<CompanyResponse | null>(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });
    useEffect(() => {
        if (company) {
            setCompanyForm(company);
        }
    }, [company]);

    const handleCompanyFormChange = (
        field: keyof CompanyResponse,
        value: any,
    ) => {
        setCompanyForm((prev) => (prev ? { ...prev, [field]: value } : prev));
    };

    const handlePublicDataChange = (field: keyof PublicData, value: any) => {
        setCompanyForm((prev) => {
            if (!prev) return prev;

            return {
                ...prev,
                publicData: prev.publicData
                    ? {
                        ...prev.publicData,
                        [field]: value,
                        updatedAt: new Date().toISOString(),
                    }
                    : {
                        logoUrl: null,
                        website: null,
                        description: null,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        [field]: value,
                    },
            };
        });
    };

    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleSaveText = () => {
        if (!companyForm || !canEditCompany) return;

        const updateData: UpdateDto = {
            name: companyForm.name,
            ruc: companyForm.ruc,
            address: companyForm.address,
            phone: companyForm.phone,
            email: companyForm.email,
            website: companyForm.publicData?.website || "",
            description: companyForm.publicData?.description || "",
        };

        updateCompanyMutation.mutate(updateData, {
            onSuccess: () => {
                setIsEditingText(false);
                showSnackbar("Datos actualizados exitosamente", "success");
            },
            onError: () => {
                showSnackbar("Error al actualizar los datos", "error");
            },
        });
    };

    const handleCancelTextEdit = () => {
        setCompanyForm(company || null);
        setIsEditingText(false);
    };

    const renderInputField = (
        label: string,
        value: string,
        onChange: (value: string) => void,
        icon?: React.ReactNode,
        type: string = "text",
        multiline: boolean = false,
        fullWidth: boolean = false,
    ) => (
        <div className={`flex flex-col gap-2 ${fullWidth ? "md:col-span-2" : ""}`}>
            <label
                className="text-sm font-medium"
                style={{ color: theme.palette.text.secondary }}
            >
                {label}
            </label>
            <div className="relative">
                {icon && (
                    <div
                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                        style={{ color: theme.palette.text.disabled }}
                    >
                        {icon}
                    </div>
                )}
                {multiline ? (
                    <textarea
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={!isEditingText}
                        className={`w-full ${icon ? "pl-10" : "px-4"} pr-4 py-3 rounded-lg border resize-none`}
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                            minHeight: "80px",
                        }}
                        rows={3}
                    />
                ) : (
                    <input
                        type={type}
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={!isEditingText}
                        className={`w-full ${icon ? "pl-10" : "px-4"} pr-4 py-3   rounded-lg border`}
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                        }}
                    />
                )}
            </div>
        </div>
    );

    // Renderizado de estados de carga y error
    if (isLoading) {
        return (
            <div
                className="min-h-screen flex justify-center items-center"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <CircularProgress />
            </div>
        );
    }

    if (error || !company || !companyForm) {
        return (
            <div
                className="min-h-screen flex justify-center items-center"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <Alert severity="error" className="rounded-lg">
                    Error al cargar los datos de la empresa
                </Alert>
            </div>
        );
    }

    // Valores seguros para publicData
    const website = companyForm.publicData?.website || "";
    const description = companyForm.publicData?.description || "";

    return (
        <div className="space-y-6">
            <HeaderSection
                title="Gestión de Empresa"
                description="Administra los datos principales de tu empresa"
            />

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar - Logo y Estado */}
                <div
                    className="w-full lg:w-96 p-6 rounded-xl border lg:sticky lg:top-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        height: "fit-content",
                    }}
                >
                    <Logo company={company} canEdit={canEditCompany} />

                    <div className="flex gap-2 w-full">
                        <div className="w-full text-center">
                            <p
                                className="text-sm font-medium mb-2"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Estado
                            </p>
                            <div
                                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${companyForm.status === "ACTIVE"
                                    ? "bg-green-100 text-green-800"
                                    : companyForm.status === "SUSPENDED"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                            >
                                {companyForm.status === "ACTIVE" && "Activo"}
                                {companyForm.status === "SUSPENDED" && "Suspendido"}
                                {companyForm.status === "PENDING" && "Pendiente"}
                            </div>
                        </div>

                        <div className="w-full text-center">
                            <p
                                className="text-sm font-medium mb-2"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Tipo
                            </p>
                            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                {companyForm.type === "EMPRESA" && "Empresa"}
                                {companyForm.type === "INDEPENDIENTE" && "Independiente"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contenido Principal */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Información Básica */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <h2
                                className="text-xl font-semibold"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Información Básica
                            </h2>

                            <div className="flex flex-wrap gap-2">
                                {!isEditingText ? (
                                    canEditCompany && <button
                                        onClick={() => setIsEditingText(true)}
                                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-shadow"
                                        style={{ backgroundColor: theme.palette.primary.main }}
                                    >
                                        <EditIcon fontSize="small" />
                                        Editar
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            onClick={handleCancelTextEdit}
                                            className="flex items-center gap-2 px-4 py-2 rounded-lg border font-medium hover:bg-gray-50 transition-colors"
                                            style={{
                                                borderColor: theme.palette.divider,
                                                color: theme.palette.text.primary,
                                            }}
                                        >
                                            <CloseIcon fontSize="small" />
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleSaveText}
                                            disabled={updateCompanyMutation.isPending}
                                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{ backgroundColor: theme.palette.primary.main }}
                                        >
                                            {updateCompanyMutation.isPending ? (
                                                <CircularProgress
                                                    size={18}
                                                    style={{ color: "white" }}
                                                />
                                            ) : (
                                                <SaveIcon fontSize="small" />
                                            )}
                                            {updateCompanyMutation.isPending
                                                ? "Guardando..."
                                                : "Guardar"}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField(
                                "Nombre de la Empresa",
                                companyForm.name,
                                (value) => handleCompanyFormChange("name", value),
                                <BusinessIcon style={{ fontSize: 20 }} />,
                            )}
                            {renderInputField(
                                "RUC",
                                companyForm.ruc,
                                (value) => handleCompanyFormChange("ruc", value),
                            )}
                            {renderInputField(
                                "Sitio Web",
                                website,
                                (value) => handlePublicDataChange("website", value),
                                <LanguageIcon style={{ fontSize: 20 }} />,
                                "url",
                                false,
                                true,
                            )}
                        </div>
                    </div>

                    {/* Información de Contacto */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Información de Contacto
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField(
                                "Correo Electrónico",
                                companyForm.email,
                                (value) => handleCompanyFormChange("email", value),
                                <EmailIcon style={{ fontSize: 20 }} />,
                                "email",
                            )}
                            {renderInputField(
                                "Teléfono",
                                companyForm.phone,
                                (value) => handleCompanyFormChange("phone", value),
                                <PhoneIcon style={{ fontSize: 20 }} />,
                                "tel",
                            )}
                            {renderInputField(
                                "Dirección",
                                companyForm.address,
                                (value) => handleCompanyFormChange("address", value),
                                <LocationIcon style={{ fontSize: 20 }} />,
                                "text",
                                true,
                                true,
                            )}
                        </div>
                    </div>

                    {/* Detalles Adicionales */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Detalles Adicionales
                        </h2>
                        <div className="grid grid-cols-1 gap-4">
                            {renderInputField(
                                "Descripción",
                                description,
                                (value) => handlePublicDataChange("description", value),
                                <DescriptionIcon style={{ fontSize: 20 }} />,
                                "text",
                                true,
                                true,
                            )}
                        </div>
                    </div>

                    {/* Información del Sistema */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Información del Sistema
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Fecha de Creación
                                </label>
                                <input
                                    type="text"
                                    value={new Date(companyForm.createdAt).toLocaleDateString(
                                        "es-ES",
                                        {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        }
                                    )}
                                    disabled
                                    className="w-full px-4 py-3 rounded-lg border opacity-60"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Última Actualización
                                </label>
                                <input
                                    type="text"
                                    value={new Date(companyForm.updatedAt).toLocaleDateString(
                                        "es-ES",
                                        {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        }
                                    )}
                                    disabled
                                    className="w-full px-4 py-3 rounded-lg border opacity-60"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    style={{ borderRadius: 8, fontWeight: 600 }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default CompanyPage;