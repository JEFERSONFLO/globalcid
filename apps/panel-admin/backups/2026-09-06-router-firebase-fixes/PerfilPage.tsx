import {
    Badge as BadgeIcon,
    PhotoCamera as CameraIcon,
    Edit as EditIcon,
    Email as EmailIcon,
    LocationOn as LocationIcon,
    Person as PersonIcon,
    Phone as PhoneIcon,
    Save as SaveIcon,
    Security as SecurityIcon,
    CloudUpload as UploadIcon,
} from "@mui/icons-material";

import {
    Alert,
    Avatar,
    Box,
    Chip,
    IconButton,
    Snackbar,
    Typography,
    useTheme,
} from "@mui/material";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../ui/buttons/Buttons";
import { userMe, useSendEmailReset, useUpdateAvatarUser, useUpdateUser } from "../hook/useUserMe";
import type { StaffUser, UpdateData, UserResponse } from "../interface/perfil.interface";

interface SnackbarState {
    open: boolean;
    message: string;
    severity: "success" | "error";
}

const UserProfilePage = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { data: user } = userMe();
    const updateUserMutation = useUpdateUser();
    const updateAvatarUserMutation = useUpdateAvatarUser();
    const sendEmailResetMutation = useSendEmailReset();
    const [isEditing, setIsEditing] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: "",
        severity: "success",
    });
    const [tempAvatar, setTempAvatar] = useState<string | null>(null); // Nuevo estado para avatar temporal

    const emptyUser: StaffUser = {
        id: "",
        firstName: "",
        lastName: "",
        dni: null,
        phone: null,
        address: null,
        avatar: "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };

    const [userForm, setUserForm] = useState<UserResponse>({
        id: user?.id || "",
        email: user?.email || "",
        role: user?.role || "",
        status: user?.status || "",
        created_at: user?.created_at || new Date().toISOString(),
        updated_at: user?.updated_at || new Date().toISOString(),
        staffUser: user?.staffUser ?? emptyUser,
    });

    useEffect(() => {
        if (user) {
            setUserForm({
                id: user.id,
                email: user.email,
                role: user.role,
                status: user.status,
                created_at: user.created_at,
                updated_at: user.updated_at,
                staffUser: user.staffUser ?? emptyUser,
            });
        }
    }, [user]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const showSnackbar = (message: string, severity: "success" | "error") =>
        setSnackbar({ open: true, message, severity });

    const handleUserFormChange = (field: keyof StaffUser, value: any) => {
        setUserForm((prev) => ({
            ...prev,
            staffUser: {
                ...prev.staffUser,
                [field]: value,
            },
        }));
    };
    const handleSaveProfile = async () => {
        if (!user) return;

        // Construimos el objeto UpdateData con los campos editables
        const updatedData: UpdateData = {
            firstName: userForm.staffUser.firstName,
            lastName: userForm.staffUser.lastName,
            dni: userForm.staffUser.dni || undefined,
            phone: userForm.staffUser.phone || undefined,
            address: userForm.staffUser.address || undefined,
        };

        try {
            await updateUserMutation.mutateAsync(updatedData);
            setIsEditing(false);
            showSnackbar("Perfil actualizado correctamente", "success");
        } catch (error) {
            showSnackbar("Error al guardar los datos", "error");
        }
    };

    const handleCancelEdit = () => {
        if (user) setUserForm(user);
        setIsEditing(false);
        setTempAvatar(null); // Limpiar avatar temporal al cancelar
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Crear URL temporal para mostrar la imagen inmediatamente
        const tempUrl = URL.createObjectURL(file);
        setTempAvatar(tempUrl);

        const formData = new FormData();
        formData.append("avatar", file);

        updateAvatarUserMutation.mutate(formData, {
            onSuccess: () => {
                showSnackbar("Avatar subido correctamente", "success");
                // Limpiar la URL temporal después de que la subida sea exitosa
                setTimeout(() => {
                    setTempAvatar(null);
                    URL.revokeObjectURL(tempUrl); // Liberar memoria
                }, 1000);
            },
            onError: () => {
                showSnackbar("Error al subir el avatar", "error");
                // Limpiar la URL temporal en caso de error
                setTempAvatar(null);
                URL.revokeObjectURL(tempUrl); // Liberar memoria
            },
        });
    };

    const triggerFileInput = () => fileInputRef.current?.click();

    const removeAvatar = () => {
        setUserForm((prev) => ({
            ...prev,
            staffUser: {
                ...prev.staffUser,
                avatar: "",
            },
        }));

        setTempAvatar(null);
        showSnackbar("Foto de perfil removida", "success");
    };

    const handleSendPasswordCode = async () => {
        if (!userForm.email) {
            showSnackbar("No se pudo identificar el correo de tu cuenta", "error");
            return;
        }

        try {
            await sendEmailResetMutation.mutateAsync(userForm.email);
            navigate("/reset-password");
        } catch (error) {
            showSnackbar("Error al enviar el código", "error");
        }
    };

    const getCurrentAvatar = () => {
        // Prioridad: avatar temporal -> avatar del usuario -> vacío
        return tempAvatar || userForm.staffUser.avatar || "";
    };

    const getRoleName = (roleId: string) => {
        const roles: Record<string, string> = {
            admin: "Administrador",
            user: "Usuario",
            manager: "Gerente",
            employee: "Empleado",
        };
        return roles[roleId] || roleId;
    };

    const getRoleColor = (roleId: string) => {
        const colors: Record<string, string> = {
            admin: theme.palette.error.main,
            user: theme.palette.primary.main,
            manager: theme.palette.warning.main,
            employee: theme.palette.info.main,
        };
        return colors[roleId] || theme.palette.primary.main;
    };

    return (
        <Box
            className="p-6 min-h-screen"
            sx={{ backgroundColor: theme.palette.background.default }}
        >
            {/* HEADER */}
            <Box className="flex items-center gap-4 mb-8">
                <PersonIcon
                    sx={{
                        fontSize: 48,
                        color: theme.palette.primary.main,
                    }}
                />
                <Box>
                    <Typography
                        variant="h4"
                        component="h1"
                        fontWeight="bold"
                        sx={{ color: theme.palette.text.primary }}
                    >
                        Mi Perfil
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{ color: theme.palette.text.secondary }}
                    >
                        Gestiona tu información personal y preferencias
                    </Typography>
                </Box>
            </Box>

            {/* MAIN LAYOUT */}
            <Box className="flex flex-col lg:flex-row gap-6 overflow-hidden">
                {/* SIDEBAR */}
                <Box
                    className="w-full lg:w-96 p-6 rounded-xl border lg:sticky lg:top-4"
                    sx={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        height: "fit-content",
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
                        Foto de Perfil
                    </Typography>

                    {/* AVATAR SECTION */}
                    <Box className="flex flex-col items-center gap-6">
                        <Box className="relative">
                            <Avatar
                                src={getCurrentAvatar()}
                                sx={{
                                    width: 160,
                                    height: 160,
                                    border: `4px solid ${theme.palette.primary.main}`,
                                    backgroundColor: theme.palette.background.default,
                                    "& .MuiAvatar-img": {
                                        objectFit: "cover",
                                    },
                                }}
                            >
                                <PersonIcon
                                    sx={{ fontSize: 60, color: theme.palette.text.disabled }}
                                />
                            </Avatar>
                            {isEditing && (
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
                                        border: `2px solid ${theme.palette.background.paper}`,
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
                            onChange={handleAvatarUpload}
                            className="hidden"
                        />

                        {/* AVATAR BUTTONS */}
                        {isEditing && (
                            <Box className="w-full flex flex-col gap-3">
                                <Button
                                    variant="outlined"
                                    startIcon={<UploadIcon />}
                                    onClick={triggerFileInput}
                                    className="rounded-lg"
                                >
                                    {getCurrentAvatar() ? "Cambiar Foto" : "Subir Foto"}
                                </Button>

                                {getCurrentAvatar() && (
                                    <Button variant="text" onClick={removeAvatar}>
                                        Remover Foto
                                    </Button>
                                )}
                            </Box>
                        )}

                        {/* USER INFO */}
                        <Box className="w-full text-center">
                            <Typography
                                variant="h6"
                                fontWeight="bold"
                                sx={{ color: theme.palette.text.primary }}
                            >
                                {user?.staffUser.firstName} {user?.staffUser.lastName}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{ color: theme.palette.text.secondary }}
                                className="mt-1"
                            >
                                {user?.email}
                            </Typography>
                            <Chip
                                label={getRoleName(user?.role!)}
                                size="small"
                                sx={{
                                    backgroundColor: getRoleColor(user?.role!),
                                    color: "white",
                                    fontWeight: "bold",
                                    marginTop: 1,
                                }}
                            />
                        </Box>

                        {/* ACTION BUTTONS */}
                        {!isEditing ? (
                            <Button
                                variant="contained"
                                startIcon={<EditIcon />}
                                onClick={() => setIsEditing(true)}
                                className="rounded-lg py-3"
                            >
                                Editar Perfil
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
                                    onClick={handleSaveProfile}
                                    className="rounded-lg py-3"
                                >
                                    Guardar Cambios
                                </Button>
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* MAIN CONTENT */}
                <Box className="flex-1 flex flex-col gap-6 ">
                    <Box className="flex-1 flex flex-col gap-6">
                        {/* PERSONAL INFO CARD */}
                        <Box
                            className="p-6 rounded-xl border"
                            sx={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider,
                            }}
                        >
                            <Typography
                                variant="h5"
                                component="h2"
                                fontWeight="semibold"
                                sx={{ color: theme.palette.text.primary }}
                                className="mb-4"
                            >
                                Información Personal
                            </Typography>

                            <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Box className="flex flex-col gap-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Nombres
                                    </Typography>
                                    <Box className="relative">
                                        <PersonIcon
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                            sx={{ color: theme.palette.text.disabled }}
                                        />
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={userForm.staffUser.firstName || ""}

                                            onChange={(e) =>
                                                handleUserFormChange("firstName", e.target.value)
                                            }
                                            className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

                                <Box className="flex flex-col gap-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Apellidos
                                    </Typography>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={userForm.staffUser.lastName}
                                        onChange={(e) =>
                                            handleUserFormChange("lastName", e.target.value)
                                        }
                                        className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

                                <Box className="flex flex-col gap-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        DNI
                                    </Typography>
                                    <Box className="relative">
                                        <BadgeIcon
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                            sx={{ color: theme.palette.text.disabled }}
                                        />
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={userForm.staffUser.dni || ""}

                                            onChange={(e) =>
                                                handleUserFormChange("dni", e.target.value)
                                            }
                                            className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

                                <Box className="flex flex-col gap-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Teléfono
                                    </Typography>
                                    <Box className="relative">
                                        <PhoneIcon
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                            sx={{ color: theme.palette.text.disabled }}
                                        />
                                        <input
                                            type="tel"
                                            disabled={!isEditing}
                                            value={userForm.staffUser.phone!}
                                            onChange={(e) =>
                                                handleUserFormChange("phone", e.target.value)
                                            }
                                            className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

                                <Box className="flex flex-col gap-2 md:col-span-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Dirección
                                    </Typography>
                                    <Box className="relative">
                                        <LocationIcon
                                            className="absolute left-3 top-4 transform"
                                            sx={{ color: theme.palette.text.disabled }}
                                        />
                                        <textarea
                                            rows={3}
                                            disabled={!isEditing}
                                            value={userForm.staffUser.address!}
                                            onChange={(e) =>
                                                handleUserFormChange("address", e.target.value)
                                            }
                                            className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed resize-none"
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
                            </Box>
                        </Box>

                        {/* ACCOUNT INFO CARD */}
                        <Box
                            className="p-6 rounded-xl border"
                            sx={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider,
                            }}
                        >
                            <Typography
                                variant="h5"
                                component="h2"
                                fontWeight="semibold"
                                sx={{ color: theme.palette.text.primary }}
                                className="mb-4"
                            >
                                Información de la Cuenta
                            </Typography>

                            <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Box className="flex flex-col gap-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Correo Electrónico
                                    </Typography>
                                    <Box className="relative">
                                        <EmailIcon
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                            sx={{ color: theme.palette.text.disabled }}
                                        />
                                        <input
                                            type="email"
                                            disabled={true} // Email no editable
                                            value={userForm.email}
                                            className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{
                                                backgroundColor: theme.palette.background.paper,
                                                borderColor: theme.palette.divider,
                                                color: theme.palette.text.primary,
                                            }}
                                        />
                                    </Box>
                                </Box>

                                <Box className="flex flex-col gap-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Rol
                                    </Typography>
                                    <Box className="relative">
                                        <BadgeIcon
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                            sx={{ color: theme.palette.text.disabled }}
                                        />
                                        <input
                                            type="text"
                                            disabled={true} // Rol no editable
                                            value={getRoleName(userForm.role)}
                                            className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{
                                                backgroundColor: theme.palette.background.paper,
                                                borderColor: theme.palette.divider,
                                                color: theme.palette.text.primary,
                                            }}
                                        />
                                    </Box>
                                </Box>

                                <Box className="flex flex-col gap-2 md:col-span-2">
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Contraseña
                                    </Typography>
                                    <Box className="flex gap-3 items-center">
                                        <Box className="flex-1">
                                            <Box className="relative">
                                                <SecurityIcon
                                                    className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                                    sx={{ color: theme.palette.text.disabled }}
                                                />
                                                <input
                                                    type="password"
                                                    disabled={true}
                                                    value="••••••••"
                                                    className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    style={{
                                                        backgroundColor: theme.palette.background.paper,
                                                        borderColor: theme.palette.divider,
                                                        color: theme.palette.text.primary,
                                                    }}
                                                />
                                            </Box>
                                        </Box>
                                        <Button
                                            variant="outlined"
                                            startIcon={<EmailIcon />}
                                            onClick={handleSendPasswordCode}
                                            className="rounded-lg py-3 whitespace-nowrap"
                                        >
                                            Enviar Código
                                        </Button>
                                    </Box>
                                    <Typography
                                        variant="caption"
                                        sx={{ color: theme.palette.text.secondary }}
                                    >
                                        Se enviará un código de verificación a tu correo para cambiar
                                        la contraseña
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        {/* ACCOUNT STATUS CARD */}
                        <Box
                            className="p-6 rounded-xl border"
                            sx={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider,
                            }}
                        >
                            <Typography
                                variant="h5"
                                component="h2"
                                fontWeight="semibold"
                                sx={{ color: theme.palette.text.primary }}
                                className="mb-4"
                            >
                                Estado de la Cuenta
                            </Typography>

                            <Box className="flex flex-col gap-4">
                                <Box className="flex justify-between items-center">
                                    <Typography sx={{ color: theme.palette.text.primary }}>
                                        Estado
                                    </Typography>
                                    <Chip
                                        label={user?.status ? "Activa" : "Inactiva"}
                                        color={user?.status ? "success" : "error"}
                                        size="small"
                                    />
                                </Box>

                                <Box className="flex justify-between items-center">
                                    <Typography sx={{ color: theme.palette.text.primary }}>
                                        Fecha de Creación
                                    </Typography>
                                    <Typography sx={{ color: theme.palette.text.secondary }}>
                                        {new Date(user?.staffUser.created_at!).toLocaleDateString("es-ES", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </Typography>
                                </Box>

                                <Box className="flex justify-between items-center">
                                    <Typography sx={{ color: theme.palette.text.primary }}>
                                        Última Actualización
                                    </Typography>
                                    <Typography sx={{ color: theme.palette.text.secondary }}>
                                        {new Date(user?.staffUser.updated_at!).toLocaleDateString("es-ES", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </Typography>
                                </Box>
                            </Box>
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

export default UserProfilePage;
