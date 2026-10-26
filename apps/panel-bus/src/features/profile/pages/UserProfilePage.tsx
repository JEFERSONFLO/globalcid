import {
    CameraAlt,
    Edit,
    Lock,
    Person,
    Save
} from "@mui/icons-material";
import {
    Alert,
    CircularProgress,
    Snackbar,
    useTheme,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { useMe, useUpdateMe } from "../../../hooks/useUsersMe";
import type { UserResponse, UserUpdate } from "../../../services/user.me.service";
import { useSendResetPasswordCode } from "../../config/hooks/usePassword";

const UserProfilePage = () => {
    const theme = useTheme();
    const { data: user, isLoading } = useMe();
    const { mutateAsync: updateMe } = useUpdateMe();

    const [isEditing, setIsEditing] = useState(false);
    const [tempUser, setTempUser] = useState<UserResponse | null>(null);
    const [message, setMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);
    const [loading, setLoading] = useState(false);

    const { mutateAsync: sendCode } = useSendResetPasswordCode();

    useEffect(() => {
        if (user) setTempUser(user);
    }, [user]);

    const handleEdit = () => {
        if (user) setTempUser(user);
        setIsEditing(true);
        setMessage(null);
    };

    const handleSave = async () => {
        if (!tempUser) return;
        setLoading(true);
        try {
            const updateData: UserUpdate = {
                first_name: tempUser.first_name,
                last_name: tempUser.last_name,
                dni: tempUser.dni,
                address: tempUser.address,
                phone: tempUser.phone,
            };

            await updateMe({ data: updateData });
            setIsEditing(false);
            setMessage({ type: "success", text: "Perfil actualizado correctamente" });
        } catch {
            setMessage({ type: "error", text: "Error al actualizar el perfil" });
        }
        setLoading(false);
    };

    const handleCancel = () => {
        setIsEditing(false);
        if (user) setTempUser(user);
        setMessage(null);
    };

    const handleChange =
        (field: keyof UserResponse) =>
            (event: React.ChangeEvent<HTMLInputElement>) => {
                setTempUser((prev) =>
                    prev ? { ...prev, [field]: event.target.value } : prev
                );
            };

    const handleProfilePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && tempUser) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setTempUser((prev) =>
                    prev ? { ...prev, avatar: e.target?.result as string } : prev
                );
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePasswordReset = async () => {
        setLoading(true);
        try {
            await sendCode();
            setMessage({
                type: "success",
                text: "Se ha enviado un código de verificación a tu correo electrónico",
            });
        } catch {
            setMessage({
                type: "error",
                text: "Error al enviar el código de verificación",
            });
        }
        setLoading(false);
    };

    // Función para renderizar campos de input
    const renderInputField = (
        label: string,
        value: string,
        onChange: (value: string) => void,
        icon?: React.ReactNode,
        type: string = "text",
        multiline: boolean = false,
        fullWidth: boolean = false
    ) => (
        <div className={`flex flex-col gap-2 ${fullWidth ? 'md:col-span-2' : ''}`}>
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
                        disabled={!isEditing}
                        className={`w-full ${icon ? 'pl-10' : 'px-4'} pr-4 py-3 rounded-lg border resize-none`}
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.primary,
                            minHeight: '80px',
                        }}
                        rows={3}
                    />
                ) : (
                    <input
                        type={type}
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={!isEditing}
                        className={`w-full ${icon ? 'pl-10' : 'px-4'} pr-4 py-3 rounded-lg border`}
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

    // Validaciones específicas
    const handleDNIChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, "").slice(0, 8);
        e.target.value = value;
        handleChange("dni")(e);
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, "");
        if (value.startsWith("51")) value = value.slice(2);
        value = value.slice(0, 9);
        e.target.value = `+51${value ? " " + value : ""}`;
        handleChange("phone")(e);
    };

    if (isLoading || !tempUser) {
        return (
            <div
                className="min-h-screen flex justify-center items-center"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <CircularProgress />
            </div>
        );
    }

    return (
        <div
            className="min-h-screen p-6"
            style={{ backgroundColor: theme.palette.background.default }}
        >
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Person
                    style={{
                        fontSize: 48,
                        color: theme.palette.primary.main
                    }}
                />
                <div>
                    <h1
                        className="text-3xl font-bold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Perfil de Usuario
                    </h1>
                    <p
                        className="text-lg"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Administra tu información personal y preferencias de cuenta
                    </p>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar - Foto de perfil y Estado */}
                <div
                    className="w-full lg:w-96 p-6 rounded-xl border lg:sticky lg:top-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        height: "fit-content"
                    }}
                >
                    <h2
                        className="text-xl font-semibold text-center mb-6"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Foto de Perfil
                    </h2>

                    <div className="flex flex-col items-center gap-6">
                        <div className="relative">
                            <div
                                className="w-40 h-40 rounded-xl border-4 flex items-center justify-center"
                                style={{
                                    borderColor: theme.palette.primary.main,
                                    backgroundColor: theme.palette.background.default,
                                }}
                            >
                                {tempUser.avatar ? (
                                    <img
                                        src={tempUser.avatar}
                                        alt="Profile"
                                        className="w-full h-full rounded-lg object-cover p-2"
                                    />
                                ) : (
                                    <Person
                                        style={{
                                            fontSize: 60,
                                            color: theme.palette.text.disabled
                                        }}
                                    />
                                )}
                            </div>

                            {isEditing && (
                                <button
                                    onClick={() => document.getElementById('profile-picture-input')?.click()}
                                    className="absolute -right-2 -bottom-2 w-10 h-10 rounded-full flex items-center justify-center border-2"
                                    style={{
                                        backgroundColor: theme.palette.primary.main,
                                        borderColor: theme.palette.background.paper,
                                        color: 'white',
                                    }}
                                >
                                    <CameraAlt fontSize="small" />
                                </button>
                            )}
                        </div>

                        <input
                            id="profile-picture-input"
                            type="file"
                            accept="image/*"
                            onChange={handleProfilePictureChange}
                            className="hidden"
                        />

                        {!isEditing ? (
                            <button
                                onClick={handleEdit}
                                className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-white font-medium"
                                style={{ backgroundColor: theme.palette.primary.main }}
                            >
                                <Edit fontSize="small" />
                                Editar Información
                            </button>
                        ) : (
                            <div className="w-full flex flex-col gap-3">
                                <button
                                    onClick={handleCancel}
                                    className="w-full px-4 py-3 rounded-lg border font-medium"
                                    style={{
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-white font-medium"
                                    style={{ backgroundColor: theme.palette.primary.main }}
                                >
                                    <Save fontSize="small" />
                                    Guardar Cambios
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Información Personal */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Información Personal
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderInputField(
                                "Nombre",
                                tempUser.first_name,
                                (value) => handleChange("first_name")({ target: { value } } as any)
                            )}
                            {renderInputField(
                                "Apellidos",
                                tempUser.last_name,
                                (value) => handleChange("last_name")({ target: { value } } as any)
                            )}
                            {renderInputField(
                                "DNI",
                                tempUser.dni,
                                (value) => handleDNIChange({ target: { value } } as any)
                            )}
                            {renderInputField(
                                "Teléfono",
                                tempUser.phone,
                                (value) => handlePhoneChange({ target: { value } } as any)
                            )}
                            {renderInputField(
                                "Correo Electrónico",
                                tempUser.email,
                                (value) => handleChange("email")({ target: { value } } as any),
                                undefined,
                                "email",
                                false,
                                true
                            )}
                            {renderInputField(
                                "Dirección",
                                tempUser.address,
                                (value) => handleChange("address")({ target: { value } } as any),
                                undefined,
                                "text",
                                true,
                                true
                            )}
                        </div>
                    </div>

                    {/* Seguridad */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Seguridad
                        </h2>
                        <div className="flex flex-col gap-4">
                            <div>
                                <p
                                    className="text-sm mb-3"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Puedes cambiar tu contraseña. Se enviará un código de verificación
                                    a tu correo electrónico.
                                </p>
                                <button
                                    onClick={handlePasswordReset}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-4 py-3 rounded-lg text-white font-medium disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.secondary.main,
                                    }}
                                >
                                    {loading ? (
                                        <CircularProgress size={16} style={{ color: 'white' }} />
                                    ) : (
                                        <Lock fontSize="small" />
                                    )}
                                    {loading ? "Enviando..." : "Solicitar cambio de contraseña"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Snackbar
                open={!!message}
                autoHideDuration={6000}
                onClose={() => setMessage(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={message?.type}
                    onClose={() => setMessage(null)}
                    style={{ borderRadius: 8, fontWeight: 600 }}
                >
                    {message?.text}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default UserProfilePage;