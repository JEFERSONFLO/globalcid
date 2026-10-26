import { Building2, Camera, Pencil, Save, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import CompanyFormFields from "./CompanyFormFields";

interface Company {
    id: string;
    name: string;
    ruc: string;
    address: string | null;
    phone: string | null;
    email: string | null;
    status: "ACTIVE" | "SUSPENDED" | "PENDING";
    type: "EMPRESA" | "INDEPENDIENTE";
    createdAt: Date;
    updatedAt: Date;
}

interface CompanyDetails {
    id: string;
    companyId: string;
    logoUrl: string;
    website: string | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const CompanyManagement: React.FC = () => {
    const [company, setCompany] = useState<Company>({
        id: "1",
        name: "Mi Empresa S.A.",
        ruc: "20100066679",
        address: "Av. Principal 123, Lima, Perú",
        phone: "+51 987 654 321",
        email: "contacto@miempresa.com",
        status: "ACTIVE",
        type: "EMPRESA",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
    });

    const [companyDetails, setCompanyDetails] = useState<CompanyDetails>({
        id: "1",
        companyId: "1",
        logoUrl: "",
        website: "www.miempresa.com",
        description:
            "Empresa dedicada a brindar soluciones tecnológicas innovadoras",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
    });

    const [isEditing, setIsEditing] = useState(false);
    const [companyForm, setCompanyForm] = useState(company);
    const [detailsForm, setDetailsForm] = useState(companyDetails);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>("");
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!snackbar.open) return;
        const timeout = window.setTimeout(() => {
            setSnackbar((current) => ({ ...current, open: false }));
        }, 6000);
        return () => window.clearTimeout(timeout);
    }, [snackbar.open, snackbar.message, snackbar.severity]);

    // Función para manejar la subida del logo
    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validar tipo de archivo
            if (!file.type.startsWith("image/")) {
                showSnackbar(
                    "Por favor, selecciona un archivo de imagen válido",
                    "error"
                );
                return;
            }

            // Validar tamaño (4MB)
            if (file.size > 4 * 1024 * 1024) {
                showSnackbar("La imagen debe ser menor a 4MB", "error");
                return;
            }

            setLogoFile(file);

            // Crear preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setLogoPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Función para activar el input file
    const handleLogoClick = () => {
        if (isEditing) {
            fileInputRef.current?.click();
        }
    };

    const handleCompanyFormChange = (field: keyof Company, value: any) => {
        setCompanyForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleDetailsFormChange = (field: keyof CompanyDetails, value: any) => {
        setDetailsForm((prev) => ({ ...prev, [field]: value }));
    };

    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleSave = () => {
        try {
            // Aquí iría la lógica para subir el logoFile si existe
            if (logoFile) {
                console.log("Subiendo logo:", logoFile.name);
                // Lógica de subida del archivo...
            }

            setCompany({ ...companyForm, updatedAt: new Date() });
            setCompanyDetails({
                ...detailsForm,
                // Actualizar logoUrl si se subió un nuevo logo
                logoUrl: logoFile ? logoPreview : companyDetails.logoUrl,
                updatedAt: new Date(),
            });
            setIsEditing(false);
            setLogoFile(null);
            showSnackbar("Datos de la empresa actualizados exitosamente", "success");
        } catch {
            showSnackbar("Error al actualizar los datos", "error");
        }
    };

    const handleCancelEdit = () => {
        setCompanyForm(company);
        setDetailsForm(companyDetails);
        setIsEditing(false);
        setLogoFile(null);
        setLogoPreview("");
    };

    return (
        <>
            <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            Información de la Empresa
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Configura los datos principales de tu empresa
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {!isEditing ? (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                                Editar
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                                >
                                    <Save className="h-4 w-4" aria-hidden="true" />
                                    Guardar
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Logo de la Empresa</h3>
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            disabled={!isEditing}
                            onClick={handleLogoClick}
                            aria-label={isEditing ? "Cambiar logo de la empresa" : "Logo de la empresa"}
                            className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-visible rounded-full border-2 border-slate-200 bg-blue-600 text-white transition-opacity enabled:cursor-pointer enabled:hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-default dark:border-slate-700"
                        >
                            <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                                {logoPreview || companyDetails.logoUrl ? (
                                    <img
                                        src={logoPreview || companyDetails.logoUrl}
                                        alt="Logo de la empresa"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Building2 className="h-10 w-10" aria-hidden="true" />
                                )}
                            </span>
                            {isEditing && (
                                <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 dark:border-slate-900">
                                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                            )}
                        </button>
                        <div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                {isEditing
                                    ? "Haz clic en el logo para cambiar la imagen"
                                    : "Logo actual de la empresa"}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Formatos: JPG, PNG, GIF. Máx: 4MB
                            </p>
                        </div>
                    </div>
                </div>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    ref={fileInputRef}
                    className="hidden"
                    aria-label="Seleccionar logo de la empresa"
                />

                <div className="mb-8 border-t border-slate-200 dark:border-slate-700" />
                <CompanyFormFields
                    company={companyForm}
                    companyDetails={detailsForm}
                    isEditing={isEditing}
                    handleCompanyFormChange={handleCompanyFormChange}
                    handleDetailsFormChange={handleDetailsFormChange}
                />
            </section>

            {snackbar.open && (
                <div className="fixed bottom-4 right-4 z-50 max-w-sm px-4" role={snackbar.severity === "error" ? "alert" : "status"}>
                    <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${
                        snackbar.severity === "error"
                            ? "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                    }`}>
                        <span className="flex-1">{snackbar.message}</span>
                        <button
                            type="button"
                            onClick={() => setSnackbar((current) => ({ ...current, open: false }))}
                            aria-label="Cerrar notificación"
                            className="rounded p-0.5 hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default CompanyManagement;
