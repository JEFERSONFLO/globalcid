import { Camera, LoaderCircle, Pencil, Save, X } from "lucide-react";
import React, { useRef } from "react";
import PersonalInfoFields from "./PersonalInfoFields";

export interface UserProfile {
    first_name: string;
    last_name: string;
    email: string;
    dni: string;
    address: string;
    phone: string;
    avatar?: string;
}

interface PersonalInfoSectionProps {
    user: UserProfile;
    tempUser: UserProfile;
    isEditing: boolean;
    loading: boolean;
    onEdit: () => void;
    onCancel: () => void;
    onSave: () => void;
    onChange: (
        field: keyof UserProfile
    ) => (e: React.ChangeEvent<HTMLInputElement>) => void;
    onProfilePictureChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const PersonalInfoSection: React.FC<PersonalInfoSectionProps> = ({
    user,
    tempUser,
    isEditing,
    loading,
    onEdit,
    onCancel,
    onSave,
    onChange,
    onProfilePictureChange,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const triggerProfilePictureChange = () => fileInputRef.current?.click();
    const displayedUser = isEditing ? tempUser : user;
    const initials = `${displayedUser.first_name?.charAt(0) ?? ""}${displayedUser.last_name?.charAt(0) ?? ""}`.toUpperCase() || "?";

    const primaryButton = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
    const secondaryButton = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700";

    return (
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
            {/* Foto de perfil */}
            <div className="flex justify-center lg:justify-start">
                <div className="relative h-36 w-36">
                    <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-blue-600 bg-slate-100 text-3xl font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                        {displayedUser.avatar ? (
                            <img
                                src={displayedUser.avatar}
                                alt={`Foto de perfil de ${displayedUser.first_name} ${displayedUser.last_name}`}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span aria-label="Sin foto de perfil">{initials}</span>
                        )}
                    </div>
                    {isEditing && (
                        <button
                            type="button"
                            onClick={triggerProfilePictureChange}
                            aria-label="Cambiar foto de perfil"
                            className="absolute bottom-2 right-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-md transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                        >
                            <Camera size={19} aria-hidden="true" />
                        </button>
                    )}
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={onProfilePictureChange}
                        accept="image/*"
                        className="hidden"
                        aria-label="Seleccionar foto de perfil"
                    />
                </div>
            </div>

            {/* Información personal */}
            <div className="min-w-0">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        Información Personal
                    </h2>
                    {!isEditing ? (
                        <button type="button" onClick={onEdit} className={primaryButton}>
                            <Pencil size={17} aria-hidden="true" />
                            Editar
                        </button>
                    ) : (
                        <div className="flex flex-wrap items-center gap-2">
                            <button type="button" onClick={onCancel} className={secondaryButton}>
                                <X size={17} aria-hidden="true" />
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={onSave}
                                className={primaryButton}
                                disabled={loading}
                                aria-busy={loading}
                            >
                                {loading ? (
                                    <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
                                ) : (
                                    <Save size={17} aria-hidden="true" />
                                )}
                                {loading ? "Guardando..." : "Guardar"}
                            </button>
                        </div>
                    )}
                </div>

                <hr className="mb-6 border-slate-200 dark:border-slate-700" />
                <PersonalInfoFields
                    user={user}
                    tempUser={tempUser}
                    isEditing={isEditing}
                    onChange={onChange}
                />
            </div>
        </section>
    );
};

export default PersonalInfoSection;
