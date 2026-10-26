import React from "react";
import type { UserProfile } from "./PersonalInfoSection";

interface PersonalInfoFieldsProps {
    user: UserProfile;
    tempUser: UserProfile;
    isEditing: boolean;
    onChange: (
        field: keyof UserProfile
    ) => (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const inputClass =
    "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:disabled:bg-slate-900";
const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300";

const PersonalInfoFields: React.FC<PersonalInfoFieldsProps> = ({
    user,
    tempUser,
    isEditing,
    onChange,
}) => {
    const handleDNIChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 8);
        onChange("dni")(e);
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, "");
        if (value.startsWith("51")) value = value.slice(2);
        value = value.slice(0, 9);
        e.target.value = `+51${value ? " " + value : ""}`;
        onChange("phone")(e);
    };

    const dniInvalid = isEditing && !!tempUser.dni && tempUser.dni.length !== 8;
    const phoneInvalid = isEditing && !!tempUser.phone && !/^\+51\s\d{9}$/.test(tempUser.phone);

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
                <label htmlFor="profile-first-name" className={labelClass}>Nombre</label>
                <input id="profile-first-name" className={inputClass} type="text"
                    value={isEditing ? tempUser.first_name : user.first_name}
                    onChange={onChange("first_name")} disabled={!isEditing} />
            </div>
            <div>
                <label htmlFor="profile-last-name" className={labelClass}>Apellidos</label>
                <input id="profile-last-name" className={inputClass} type="text"
                    value={isEditing ? tempUser.last_name : user.last_name}
                    onChange={onChange("last_name")} disabled={!isEditing} />
            </div>
            <div>
                <label htmlFor="profile-dni" className={labelClass}>DNI</label>
                <input id="profile-dni" className={`${inputClass} ${dniInvalid ? "border-red-500" : ""}`}
                    type="text" inputMode="numeric" pattern="[0-9]*" maxLength={8}
                    value={isEditing ? tempUser.dni : user.dni}
                    onChange={handleDNIChange} disabled={!isEditing}
                    aria-invalid={dniInvalid} aria-describedby={dniInvalid ? "profile-dni-error" : undefined} />
                {isEditing && tempUser.dni.length !== 8 && (
                    <p id="profile-dni-error" className="mt-1 text-xs text-red-600" role="status">
                        El DNI debe tener 8 dígitos
                    </p>
                )}
            </div>
            <div>
                <label htmlFor="profile-phone" className={labelClass}>Teléfono</label>
                <input id="profile-phone" className={`${inputClass} ${phoneInvalid ? "border-red-500" : ""}`}
                    type="text" inputMode="tel" maxLength={13}
                    value={isEditing ? tempUser.phone : user.phone}
                    onChange={handlePhoneChange} disabled={!isEditing}
                    aria-invalid={phoneInvalid} aria-describedby={phoneInvalid ? "profile-phone-error" : undefined} />
                {isEditing && !/^\+51\s\d{9}$/.test(tempUser.phone) && (
                    <p id="profile-phone-error" className="mt-1 text-xs text-red-600" role="status">
                        Formato: +51 9XXXXXXXX
                    </p>
                )}
            </div>
            <div className="sm:col-span-2">
                <label htmlFor="profile-email" className={labelClass}>Correo Electrónico</label>
                <input id="profile-email" className={inputClass} type="email"
                    value={isEditing ? tempUser.email : user.email}
                    onChange={onChange("email")} disabled />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
                <label htmlFor="profile-address" className={labelClass}>Dirección</label>
                <textarea id="profile-address" className={inputClass} rows={2}
                    value={isEditing ? tempUser.address : user.address}
                    onChange={(e) => {
                        // El contrato existente del formulario utiliza ChangeEvent<HTMLInputElement>.
                        // Se propaga un evento con el valor actualizado sin modificar el hook consumidor.
                        const inputEvent = e as unknown as React.ChangeEvent<HTMLInputElement>;
                        onChange("address")(inputEvent);
                    }} disabled={!isEditing} />
            </div>
        </div>
    );
};

export default PersonalInfoFields;
