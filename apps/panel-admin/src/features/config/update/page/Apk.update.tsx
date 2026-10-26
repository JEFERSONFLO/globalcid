import { Check, File, Smartphone, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useTheme } from "../../../../hooks/useTheme";
import { useUploadApkUpdate } from "../hooks/update.hook";

const ApkUpdate = () => {
    const { theme } = useTheme();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadApkUpdate = useUploadApkUpdate();

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [version, setVersion] = useState("");
    const [buildNumber, setBuildNumber] = useState<number | "">("");
    const [changelog, setChangelog] = useState("");
    const [mandatory, setMandatory] = useState(false);
    const [progress, setProgress] = useState(0);

    const isUploading = uploadApkUpdate.isPending;

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setSelectedFile(file);
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleUpload = async () => {
        if (!selectedFile || !version || !buildNumber) {
            alert("Completa los campos obligatorios y selecciona un archivo APK.");
            return;
        }

        const formData = new FormData();
        formData.append("platform", "ANDROID");
        formData.append("version", version);
        formData.append("buildNumber", String(buildNumber));
        formData.append("changelog", changelog);
        formData.append("mandatory", mandatory ? "true" : "false");
        formData.append("apkFileName", selectedFile.name);
        formData.append("apk", selectedFile, selectedFile.name);

        try {
            setProgress(0);

            const response = await uploadApkUpdate.mutateAsync({
                formData,
                onUploadProgress: (event) => {
                    if (event.total) {
                        const percent = Math.round((event.loaded * 100) / event.total);
                        setProgress(percent);
                    }
                },
            });

            console.log("APK subido con éxito:", response);
            alert("APK actualizado correctamente");

            // Limpiar campos
            setSelectedFile(null);
            setVersion("");
            setBuildNumber("");
            setChangelog("");
            setMandatory(false);
        } catch (err: any) {
            console.error("Error al subir APK:", err);
            alert("Error al subir APK: " + (err?.response?.data?.message || err?.message || "Desconocido"));
        } finally {
            setProgress(0);
        }
    };

    return (
        <div className="min-h-screen p-6" style={{ backgroundColor: theme.palette.background.default }}>
            <div className="max-w-3xl mx-auto">
                {/* Encabezado */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.palette.primary.main }}>
                            <Smartphone className="text-white" size={24} />
                        </div>
                        <h1 className="text-2xl font-bold" style={{ color: theme.palette.text.primary }}>
                            Subir APK de Actualización
                        </h1>
                    </div>
                    <p className="text-base" style={{ color: theme.palette.text.secondary }}>
                        Sube la nueva versión de la aplicación Android (.apk)
                    </p>
                </div>

                {/* Área de subida */}
                <div
                    className="rounded-xl border-2 border-dashed p-6 mb-6 text-center cursor-pointer transition-colors"
                    style={{ borderColor: theme.palette.divider, backgroundColor: theme.palette.background.paper }}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload size={48} className="mx-auto mb-4" style={{ color: theme.palette.text.secondary }} />
                    <h2 className="text-lg font-medium mb-2" style={{ color: theme.palette.text.primary }}>Selecciona el archivo APK</h2>
                    <p className="mb-4 text-sm" style={{ color: theme.palette.text.secondary }}>Arrastra y suelta o haz clic para buscar</p>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors" style={{ backgroundColor: theme.palette.primary.main, color: '#fff' }}>
                        <File size={16} /> Seleccionar Archivo
                    </div>
                    <p className="mt-4 text-xs" style={{ color: theme.palette.text.disabled }}>Formato: .apk • Tamaño máximo: 2GB</p>
                    <input ref={fileInputRef} type="file" accept=".apk" className="hidden" onChange={handleFileSelect} disabled={isUploading} />
                </div>

                {/* Vista previa del archivo */}
                {selectedFile && (
                    <div className="rounded-xl p-4 mb-6" style={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-md" style={{ backgroundColor: theme.palette.primary.light + '20' }}>
                                    <File size={20} style={{ color: theme.palette.primary.main }} />
                                </div>
                                <div>
                                    <h3 className="font-medium" style={{ color: theme.palette.text.primary }}>{selectedFile.name}</h3>
                                    <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                    </p>
                                    {isUploading && <p className="text-xs mt-1" style={{ color: theme.palette.primary.main }}>Subiendo: {progress}%</p>}
                                </div>
                            </div>
                            <button onClick={handleRemoveFile} className="p-1 rounded hover:bg-red-500/10 transition-colors" style={{ color: theme.palette.error.main }} disabled={isUploading}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Campos del formulario */}
                <div className="rounded-xl p-6 mb-6" style={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }}>
                    <h3 className="font-medium mb-4" style={{ color: theme.palette.text.primary }}>Información de la Versión</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: theme.palette.text.primary }}>Versión *</label>
                            <input
                                type="text"
                                placeholder="ej. 1.0.3"
                                value={version}
                                onChange={(e) => setVersion(e.target.value)}
                                className="w-full p-2 rounded-md border text-sm"
                                style={{ backgroundColor: theme.palette.background.default, borderColor: theme.palette.divider, color: theme.palette.text.primary }}
                                disabled={isUploading}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: theme.palette.text.primary }}>Número de Build *</label>
                            <input
                                type="number"
                                placeholder="ej. 15"
                                value={buildNumber}
                                onChange={(e) => setBuildNumber(Number(e.target.value))}
                                className="w-full p-2 rounded-md border text-sm"
                                style={{ backgroundColor: theme.palette.background.default, borderColor: theme.palette.divider, color: theme.palette.text.primary }}
                                disabled={isUploading}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1" style={{ color: theme.palette.text.primary }}>Notas de la versión</label>
                            <textarea
                                placeholder="Describe los cambios de esta versión..."
                                rows={3}
                                value={changelog}
                                onChange={(e) => setChangelog(e.target.value)}
                                className="w-full p-2 rounded-md border text-sm"
                                style={{ backgroundColor: theme.palette.background.default, borderColor: theme.palette.divider, color: theme.palette.text.primary, resize: 'vertical' }}
                                disabled={isUploading}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <input type="checkbox" id="mandatory" checked={mandatory} onChange={(e) => setMandatory(e.target.checked)} className="rounded" style={{ accentColor: theme.palette.primary.main }} disabled={isUploading} />
                            <label htmlFor="mandatory" className="text-sm" style={{ color: theme.palette.text.primary }}>Actualización obligatoria</label>
                        </div>
                    </div>
                </div>

                {/* Botón de acción */}
                <div className="flex justify-end gap-3">
                    <button onClick={() => setSelectedFile(null)} className="px-4 py-2 rounded-md text-sm font-medium transition-colors" style={{ backgroundColor: 'transparent', color: theme.palette.text.secondary, border: `1px solid ${theme.palette.divider}` }} disabled={isUploading}>
                        Cancelar
                    </button>

                    <button
                        onClick={handleUpload}
                        disabled={!selectedFile || isUploading}
                        className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors`}
                        style={{ backgroundColor: selectedFile ? theme.palette.primary.main : theme.palette.action.disabled, color: '#fff' }}
                    >
                        {isUploading ? `Subiendo... (${progress}%)` : <><Check size={16} /> Subir Actualización</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApkUpdate;
