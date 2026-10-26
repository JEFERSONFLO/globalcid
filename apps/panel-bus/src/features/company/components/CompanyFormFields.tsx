import React, { useId } from "react";
import type { ReactNode } from "react";
import { Building2, FileText, Globe, Mail, MapPin, Phone } from "lucide-react";

interface Company {
    name: string;
    ruc: string;
    address: string | null;
    phone: string | null;
    email: string | null;
}

interface CompanyDetails {
    logoUrl: string;
    website: string | null;
    description: string | null;
}

interface Props {
    company: Company;
    companyDetails: CompanyDetails;
    isEditing: boolean;
    handleCompanyFormChange: (field: keyof Company, value: any) => void;
    handleDetailsFormChange: (field: keyof CompanyDetails, value: any) => void;
}

interface FieldProps {
    label: string;
    value: string;
    disabled: boolean;
    onChange: (value: string) => void;
    icon?: ReactNode;
    multiline?: boolean;
    rows?: number;
}

const controlClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors " +
    "placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 " +
    "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 " +
    "dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800";

const Field: React.FC<FieldProps> = ({
    label,
    value,
    disabled,
    onChange,
    icon,
    multiline = false,
    rows,
}) => {
    const id = useId();
    const className = `${controlClass} ${icon ? "pl-10" : ""}`;

    return (
        <div className="min-w-0 space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                {label}
            </label>
            <div className="relative">
                {icon && (
                    <span className="pointer-events-none absolute left-3 top-2.5 text-slate-400" aria-hidden="true">
                        {icon}
                    </span>
                )}
                {multiline ? (
                    <textarea
                        id={id}
                        rows={rows}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={disabled}
                        className={`${className} resize-y`}
                    />
                ) : (
                    <input
                        id={id}
                        type="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={disabled}
                        className={className}
                    />
                )}
            </div>
        </div>
    );
};

const CompanyFormFields: React.FC<Props> = ({
    company,
    companyDetails,
    isEditing,
    handleCompanyFormChange,
    handleDetailsFormChange,
}) => (
    <div className="space-y-10">
        {/* Información básica y contacto */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <section>
                <h3 className="mb-4 text-base font-semibold text-blue-600 dark:text-blue-400">
                    Información Básica
                </h3>
                <div className="flex flex-col gap-4">
                    <Field
                        label="Nombre de la Empresa"
                        icon={<Building2 className="h-4 w-4" />}
                        value={company.name}
                        onChange={(value) => handleCompanyFormChange("name", value)}
                        disabled={!isEditing}
                    />
                    <Field
                        label="RUC"
                        value={company.ruc}
                        onChange={(value) => handleCompanyFormChange("ruc", value)}
                        disabled={!isEditing}
                    />
                </div>
            </section>

            <section>
                <h3 className="mb-4 text-base font-semibold text-blue-600 dark:text-blue-400">
                    Información de Contacto
                </h3>
                <div className="flex flex-col gap-4">
                    <Field
                        label="Dirección"
                        multiline
                        rows={2}
                        icon={<MapPin className="h-4 w-4" />}
                        value={company.address || ""}
                        onChange={(value) => handleCompanyFormChange("address", value)}
                        disabled={!isEditing}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field
                            label="Teléfono"
                            icon={<Phone className="h-4 w-4" />}
                            value={company.phone || ""}
                            onChange={(value) => handleCompanyFormChange("phone", value)}
                            disabled={!isEditing}
                        />
                        <Field
                            label="Correo Electrónico"
                            icon={<Mail className="h-4 w-4" />}
                            value={company.email || ""}
                            onChange={(value) => handleCompanyFormChange("email", value)}
                            disabled={!isEditing}
                        />
                    </div>
                </div>
            </section>
        </div>

        <hr className="border-slate-200 dark:border-slate-700" />

        <section>
            <h3 className="mb-4 text-base font-semibold text-blue-600 dark:text-blue-400">
                Detalles Adicionales
            </h3>
            <div className="flex flex-col gap-4">
                <Field
                    label="Sitio Web"
                    icon={<Globe className="h-4 w-4" />}
                    value={companyDetails.website || ""}
                    onChange={(value) => handleDetailsFormChange("website", value)}
                    disabled={!isEditing}
                />
                <Field
                    label="Descripción"
                    multiline
                    rows={3}
                    icon={<FileText className="h-4 w-4" />}
                    value={companyDetails.description || ""}
                    onChange={(value) => handleDetailsFormChange("description", value)}
                    disabled={!isEditing}
                />
            </div>
        </section>
    </div>
);

export default CompanyFormFields;
