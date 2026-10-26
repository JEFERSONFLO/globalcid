import {
    Business as BusinessIcon,
    PhotoCamera as CameraIcon,
    Description as DescriptionIcon,
    Edit as EditIcon,
    Email as EmailIcon,
    Facebook as FacebookIcon,
    Instagram as InstagramIcon,
    Language as LanguageIcon,
    LinkedIn as LinkedInIcon,
    Phone as PhoneIcon,
    Policy as PolicyIcon,
    Save as SaveIcon,
    SupportAgent as SupportIcon,
    Twitter as TwitterIcon
} from "@mui/icons-material";

import {
    Alert,
    Avatar,
    Box,
    IconButton,
    Snackbar,
    Typography,
    useTheme
} from "@mui/material";

import { useEffect, useRef, useState } from "react";
import { Button } from "../../../ui/buttons/Buttons";
import { useCompany, useUpdateAvatar, useUpdateCompany } from "../hook/useComapny";
import { type CompanyUpdate } from "../services/company.service";

interface SnackbarState {
    open: boolean;
    message: string;
    severity: "success" | "error";
}

const CompanyPage = () => {
    const theme = useTheme();

    const { data: company, refetch } = useCompany();
    const updateCompanyMutation = useUpdateCompany();
    const updateAvatarMutation = useUpdateAvatar();

    const [isEditingCompany, setIsEditingCompany] = useState(false);
    const [companyForm, setCompanyForm] = useState<CompanyUpdate | null>(null);
    const [tempLogo, setTempLogo] = useState<string | null>(null); // Nuevo estado para logo temporal

    const [snackbar, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: "",
        severity: "success",
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const showSnackbar = (message: string, severity: "success" | "error") =>
        setSnackbar({ open: true, message, severity });

    // Cargar solo campos permitidos en el formulario
    useEffect(() => {
        if (company) {
            const {
                id,
                logoUrl,
                ...editableFields
            } = company;

            setCompanyForm(editableFields);
        }
    }, [company]);

    const handleCompanyFormChange = (field: keyof CompanyUpdate, value: any) => {
        setCompanyForm((prev) => prev ? { ...prev, [field]: value } : prev);
    };

    const handleSaveCompany = () => {
        if (!companyForm) return;

        updateCompanyMutation.mutate(companyForm, {
            onSuccess: () => {
                setIsEditingCompany(false);
                showSnackbar("Datos actualizados correctamente", "success");
            },
            onError: () => {
                showSnackbar("Error al actualizar", "error");
            }
        });
    };

    const handleCancelEdit = () => {
        if (!company) return;

        const { id, logoUrl, ...editableFields } = company;
        setCompanyForm(editableFields);
        setIsEditingCompany(false);
        setTempLogo(null); // Limpiar logo temporal al cancelar
    };

    // Upload de logo (NO toca el form)
    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Crear URL temporal para mostrar la imagen inmediatamente
        const tempUrl = URL.createObjectURL(file);
        setTempLogo(tempUrl);

        const formData = new FormData();
        formData.append("logoUrl", file);

        updateAvatarMutation.mutate(formData, {
            onSuccess: () => {
                showSnackbar("Logo subido correctamente", "success");
                // Limpiar la URL temporal después de que la subida sea exitosa
                setTimeout(() => {
                    setTempLogo(null);
                    URL.revokeObjectURL(tempUrl); // Liberar memoria
                }, 1000);
            },
            onError: () => {
                showSnackbar("Error al subir el logo", "error");
                // Limpiar la URL temporal en caso de error
                setTempLogo(null);
                URL.revokeObjectURL(tempUrl); // Liberar memoria
            },
        });
    };

    const triggerFileInput = () => fileInputRef.current?.click();

    const removeLogo = async () => {
        // API real para remover logo
        // await removeCompanyLogo()

        setTempLogo(null); // Limpiar logo temporal
        showSnackbar("Logo removido", "success");
        refetch();
    };

    const getCurrentLogo = () => {
        // Prioridad: logo temporal -> logo de la compañía -> vacío
        return tempLogo || company?.logoUrl || "";
    };

    // Render input genérico
    const renderInputField = (
        label: string,
        field: keyof CompanyUpdate,
        type: string = "text",
        icon?: React.ReactNode,
        fullWidth: boolean = false
    ) => (
        <Box className={`flex flex-col gap-2 ${fullWidth ? "md:col-span-2" : ""}`}>
            <Typography
                variant="body2"
                fontWeight="medium"
                sx={{ color: theme.palette.text.secondary }}
            >
                {label}
            </Typography>

            <Box className="relative">
                {icon && (
                    <Box className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        {icon}
                    </Box>
                )}

                <input
                    type={type}
                    disabled={!isEditingCompany}
                    value={(companyForm?.[field] as string) || ""}
                    onChange={(e) => handleCompanyFormChange(field, e.target.value)}
                    className={`w-full ${icon ? "pl-10" : "px-4"} pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed`}
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        color: theme.palette.text.primary,
                    }}
                    onFocus={(e) => {
                        e.target.style.borderColor = theme.palette.primary.main;
                        e.target.style.boxShadow = `0 0 0 2px ${theme.palette.primary.light}33`;
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = theme.palette.divider;
                        e.target.style.boxShadow = "none";
                    }}
                />
            </Box>
        </Box>
    );

    return (
        <Box className="p-6" sx={{ backgroundColor: theme.palette.background.default }}>
            <Box className="flex items-center gap-4 mb-8">
                <BusinessIcon
                    sx={{
                        fontSize: 48,
                        color: theme.palette.primary.main
                    }}
                />
                <Box>
                    <Typography
                        variant="h4"
                        component="h1"
                        fontWeight="bold"
                        sx={{ color: theme.palette.text.primary }}
                    >
                        Gestión de Empresa
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{ color: theme.palette.text.secondary }}
                    >
                        Administra los datos principales de tu empresa
                    </Typography>
                </Box>
            </Box>

            <Box className="flex flex-col lg:flex-row gap-6">
                <Box
                    className="w-full lg:w-96 p-6 rounded-xl border lg:sticky lg:top-4"
                    sx={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        height: "fit-content"
                    }}
                >
                    <Typography
                        variant="h5"
                        component="h2"
                        fontWeight="semibold"
                        textAlign="center"
                        sx={{ color: theme.palette.text.primary }}
                        className="mb-6"
                    >
                        Logo y Estado
                    </Typography>

                    <Box className="flex flex-col items-center gap-6">
                        <Box className="relative">
                            <Avatar
                                src={getCurrentLogo()}
                                sx={{
                                    width: 160,
                                    height: 160,
                                    border: `4px solid ${theme.palette.primary.main}`,
                                    backgroundColor: theme.palette.background.default,
                                    "& .MuiAvatar-img": {
                                        objectFit: "contain",
                                        padding: 1
                                    }
                                }}
                                variant="rounded"
                            >
                                {!getCurrentLogo() && (
                                    <BusinessIcon sx={{ fontSize: 60, color: theme.palette.text.disabled }} />
                                )}
                            </Avatar>

                            {isEditingCompany && (
                                <IconButton
                                    size="small"
                                    onClick={triggerFileInput}
                                    sx={{
                                        position: "absolute",
                                        right: -8,
                                        bottom: -8,
                                        backgroundColor: theme.palette.primary.main,
                                        color: "white",
                                        "&:hover": {
                                            backgroundColor: theme.palette.primary.dark,
                                        },
                                        width: 40,
                                        height: 40,
                                        border: `2px solid ${theme.palette.background.paper}`
                                    }}
                                >
                                    <CameraIcon />
                                </IconButton>
                            )}
                        </Box>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                        />

                        {isEditingCompany && (
                            <Box className="w-full flex flex-col gap-3">
                                {getCurrentLogo() && (
                                    <Button
                                        variant="destructive"
                                        onClick={removeLogo}
                                    >
                                        Remover Logo
                                    </Button>
                                )}
                            </Box>
                        )}

                        {!isEditingCompany ? (
                            <Button
                                variant="contained"
                                startIcon={<EditIcon />}
                                onClick={() => setIsEditingCompany(true)}
                                className="rounded-lg py-3"
                            >
                                Editar Información
                            </Button>
                        ) : (
                            <Box className="w-full flex flex-col gap-3">
                                <Button
                                    variant="outlined"
                                    onClick={handleCancelEdit}
                                    className="rounded-lg py-3"
                                >
                                    Cancelar
                                </Button>

                                <Button
                                    variant="contained"
                                    startIcon={<SaveIcon />}
                                    onClick={handleSaveCompany}
                                    className="rounded-lg py-3"
                                >
                                    Guardar Cambios
                                </Button>
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* MAIN CONTENT */}
                <Box className="flex-1 flex flex-col gap-6">
                    {/* BASIC INFO CARD */}
                    <Box
                        className="p-6 rounded-xl border"
                        sx={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <Typography
                            variant="h5"
                            component="h2"
                            fontWeight="semibold"
                            sx={{ color: theme.palette.text.primary }}
                            className="mb-4"
                        >
                            Información Básica
                        </Typography>

                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField("Nombre Comercial", "name", "text", <BusinessIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Razón Social", "legalName", "text")}
                            {renderInputField("RUC", "ruc", "text")}
                            {renderInputField("Sitio Web", "website", "url", <LanguageIcon sx={{ color: theme.palette.text.disabled }} />, true)}
                        </Box>
                    </Box>

                    {/* CONTACT INFO CARD */}
                    <Box
                        className="p-6 rounded-xl border"
                        sx={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <Typography
                            variant="h5"
                            component="h2"
                            fontWeight="semibold"
                            sx={{ color: theme.palette.text.primary }}
                            className="mb-4"
                        >
                            Información de Contacto
                        </Typography>

                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField("Correo Electrónico", "email", "email", <EmailIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Teléfono", "phone", "tel", <PhoneIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Dirección", "address", "text", undefined, true)}
                        </Box>
                    </Box>

                    {/* SUPPORT INFO CARD */}
                    <Box
                        className="p-6 rounded-xl border"
                        sx={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <Typography
                            variant="h5"
                            component="h2"
                            fontWeight="semibold"
                            sx={{ color: theme.palette.text.primary }}
                            className="mb-4"
                        >
                            Soporte y Atención al Cliente
                        </Typography>

                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField("Email de Soporte", "supportEmail", "email", <SupportIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Teléfono de Soporte", "supportPhone", "tel", <PhoneIcon sx={{ color: theme.palette.text.disabled }} />)}
                        </Box>
                    </Box>

                    {/* SOCIAL MEDIA CARD */}
                    <Box
                        className="p-6 rounded-xl border"
                        sx={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <Typography
                            variant="h5"
                            component="h2"
                            fontWeight="semibold"
                            sx={{ color: theme.palette.text.primary }}
                            className="mb-4"
                        >
                            Redes Sociales
                        </Typography>

                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField("Facebook", "facebookUrl", "url", <FacebookIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Instagram", "instagramUrl", "url", <InstagramIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Twitter", "twitterUrl", "url", <TwitterIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("LinkedIn", "linkedinUrl", "url", <LinkedInIcon sx={{ color: theme.palette.text.disabled }} />)}
                        </Box>
                    </Box>

                    {/* LEGAL DOCUMENTS CARD */}
                    <Box
                        className="p-6 rounded-xl border"
                        sx={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <Typography
                            variant="h5"
                            component="h2"
                            fontWeight="semibold"
                            sx={{ color: theme.palette.text.primary }}
                            className="mb-4"
                        >
                            Documentos Legales
                        </Typography>

                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField("Política de Privacidad", "privacyPolicyUrl", "url", <PolicyIcon sx={{ color: theme.palette.text.disabled }} />)}
                            {renderInputField("Términos y Condiciones", "termsUrl", "url", <DescriptionIcon sx={{ color: theme.palette.text.disabled }} />)}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* SNACKBAR */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    sx={{ borderRadius: 2, fontWeight: 600 }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default CompanyPage;