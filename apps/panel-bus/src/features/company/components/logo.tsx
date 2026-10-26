import { AddAPhoto, Business, Save } from "@mui/icons-material";
import { Alert, Snackbar, useTheme } from "@mui/material";
import { useRef, useState } from "react";
import type { CompanyResponse } from "../services/company.service";
import { useUploadCompanyAvatar } from "../hook/useCompany";

interface LogoProps {
    company: CompanyResponse;
    canEdit: boolean;
}

const Logo = ({ company, canEdit }: LogoProps) => {
    const [isEditingLogo, setIsEditingLogo] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });
    const [logoPreview, setLogoPreview] = useState<string>("");
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbar({ open: true, message, severity });
    };
    const theme = useTheme();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { mutate: uploadAvatar, isPending } = useUploadCompanyAvatar();



    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !canEdit) return;
        if (!file.type.startsWith("image/")) {
            showSnackbar(
                "Por favor, selecciona un archivo de imagen válido",
                "error",
            );
            return;
        }
        if (file.size > 4 * 1024 * 1024) {
            showSnackbar("La imagen debe ser menor a 4MB", "error");
            return;
        }
        setLogoFile(file);
        const objectUrl = URL.createObjectURL(file);
        setLogoPreview(objectUrl);
    };

    const handleCancelLogoEdit = () => {
        // Limpiar URL object si existe
        if (logoPreview && logoPreview.startsWith("blob:")) {
            URL.revokeObjectURL(logoPreview);
        }
        setLogoPreview("");
        setLogoFile(null);
        setIsEditingLogo(false);
    };

    const removeLogo = () => {
        if (logoPreview && logoPreview.startsWith("blob:")) {
            URL.revokeObjectURL(logoPreview);
        }
        setLogoPreview("");
        setLogoFile(null);
        showSnackbar("Logo removido exitosamente", "success");
    };

    const handleSaveLogo = () => {
        if (!canEdit || !logoFile) {
            showSnackbar("No hay logo para guardar", "error");
            return;
        }

        uploadAvatar(logoFile, {
            onSuccess: () => {
                setIsEditingLogo(false);
                setLogoFile(null);

                if (logoPreview.startsWith("blob:")) {
                    URL.revokeObjectURL(logoPreview);
                }

                setLogoPreview("");
                showSnackbar("Logo actualizado exitosamente", "success");
            },
            onError: () => {
                showSnackbar("Error al actualizar el logo", "error");
            },
        });
    };

    // Determinar qué URL mostrar: la preview o la del company
    const logoUrl = logoPreview || company.publicData?.logoUrl || "";

    const handleLogoClick = () => {
        if (isEditingLogo) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="pb-6">
            <h2
                className="text-xl font-semibold text-center mb-6"
                style={{ color: theme.palette.text.primary }}
            >
                Logo y Estado
            </h2>

            <div className="flex flex-col items-center gap-6">
                <div className="relative">
                    <div
                        className="w-40 h-40 rounded-xl border-4 flex items-center justify-center cursor-pointer relative overflow-hidden"
                        style={{
                            borderColor: isEditingLogo
                                ? theme.palette.primary.main
                                : theme.palette.divider,
                            backgroundColor: theme.palette.background.default,
                            transition: "border-color 0.3s ease",
                        }}
                        onClick={handleLogoClick}
                    >
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt="Company logo"
                                className="w-full h-full rounded-lg object-cover p-2"
                            />
                        ) : (
                            <Business
                                style={{
                                    fontSize: 60,
                                    color: theme.palette.text.disabled,
                                }}
                            />
                        )}

                        {/* Overlay para edición - ahora con pointer-events-none y mejor transparencia */}
                        {isEditingLogo && (
                            <div
                                className="absolute inset-0 flex items-center justify-center rounded-xl transition-all duration-200"
                                style={{
                                    backgroundColor: "rgba(0, 0, 0, 0.3)",
                                    pointerEvents: "none", // Permite que los clicks pasen a la imagen
                                }}
                            >
                                <div
                                    className="rounded-full p-3"
                                    style={{
                                        backgroundColor: "rgba(255, 255, 255, 0.9)",
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                                    }}
                                >
                                    <AddAPhoto
                                        style={{
                                            fontSize: 32,
                                            color: theme.palette.primary.main,
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {isEditingLogo && (
                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-500 whitespace-nowrap">
                            Haz clic para cambiar la imagen
                        </div>
                    )}
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                />

                {/* Botones para editar logo */}
                {!isEditingLogo ? (
                    canEdit && <button
                        onClick={() => setIsEditingLogo(true)}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border-2 font-medium transition-all duration-200 hover:bg-opacity-10"
                        style={{
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            backgroundColor: "transparent",
                        }}
                    >
                        <AddAPhoto fontSize="small" />
                        Cambiar Logo
                    </button>
                ) : (
                    <div className="w-full flex flex-col gap-3">
                        {logoUrl && (
                            <button
                                onClick={removeLogo}
                                className="w-full px-4 py-2 rounded-lg text-white font-medium transition-all duration-200 hover:opacity-90"
                                style={{ backgroundColor: theme.palette.error.main }}
                            >
                                Remover Logo
                            </button>
                        )}
                        <div className="flex gap-2">
                            <button
                                onClick={handleCancelLogoEdit}
                                className="flex-1 px-4 py-3 rounded-lg border font-medium transition-all duration-200 hover:bg-opacity-10"
                                style={{
                                    borderColor: theme.palette.divider,
                                    color: theme.palette.text.primary,
                                    backgroundColor: "transparent",
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveLogo}
                                disabled={!logoFile || isPending}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-white font-medium transition-all duration-200 hover:opacity-90 disabled:opacity-50"
                                style={{ backgroundColor: theme.palette.primary.main }}
                            >
                                <Save fontSize="small" />
                                {isPending ? "Guardando..." : "Guardar"}
                            </button>
                        </div>
                    </div>
                )}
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

export default Logo;


