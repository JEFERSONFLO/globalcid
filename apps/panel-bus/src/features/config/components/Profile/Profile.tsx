import { LockKeyhole, LoaderCircle, UserRound } from "lucide-react";
import React, { useState, useEffect } from "react";
import PersonalInfoSection from "./PersonalInfoSection";
import { useMe, useUpdateMe } from "../../../../hooks/useUsersMe";


import type { UserResponse, UserUpdate } from "../../../../services/user.me.service";
import { useSendResetPasswordCode } from "../../hooks/usePassword";

const ProfileManagement = () => {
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
            await sendCode(); // Llama al hook aquí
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

    if (isLoading || !tempUser) {
        return (
            <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Cargando perfil">
                <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
                <span className="sr-only">Cargando perfil...</span>
            </div>
        );
    }

    return (
        <main className="min-h-screen space-y-6">
            <header className="border-b border-slate-200 pb-4 dark:border-slate-700">
                <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-white">
                        {tempUser.avatar ? (
                            <img src={tempUser.avatar} alt="Foto de perfil" className="h-full w-full object-cover" />
                        ) : (
                            <UserRound className="h-6 w-6" aria-hidden="true" />
                        )}
                    </div>
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Perfil de Usuario</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Administra tu información personal y preferencias de cuenta
                        </p>
                    </div>
                </div>
            </header>

            {message && (
                <div
                    role={message.type === "error" ? "alert" : "status"}
                    className={`rounded-lg border px-4 py-3 text-sm ${
                        message.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                            : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
                    }`}
                >
                    {message.text}
                </div>
            )}

            <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:p-6">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 md:p-8">
                    <PersonalInfoSection
                        user={tempUser}
                        tempUser={tempUser}
                        isEditing={isEditing}
                        loading={loading}
                        onEdit={handleEdit}
                        onCancel={handleCancel}
                        onSave={handleSave}
                        onChange={handleChange}
                        onProfilePictureChange={handleProfilePictureChange}
                    />
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 md:p-8">
                    <h2 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">Seguridad</h2>
                    <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
                        Puedes cambiar tu contraseña. Se enviará un código de verificación
                        a tu correo electrónico.
                    </p>
                    <button
                        type="button"
                        onClick={handlePasswordReset}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                        )}
                        {loading ? "Enviando..." : "Solicitar cambio de contraseña"}
                    </button>
                </div>
            </section>
        </main>
    );
};

export default ProfileManagement;
