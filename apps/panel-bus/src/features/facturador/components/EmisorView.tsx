import { memo, useEffect, useRef, useState, useCallback } from "react";
import { useTheme } from "@mui/material";
import type { Emisor } from "../types/emisor.type";

type Props = {
    emisor: Emisor;
    onUpdate?: (data: Emisor) => void;
};

// ✅ Fuera del componente principal
const Input = ({
    field,
    type = "text",
    editMode,
    form,
    onChange,
    theme,
}: {
    field: keyof Emisor;
    type?: string;
    editMode: boolean;
    form: Emisor;
    onChange: (key: keyof Emisor, value: any) => void;
    theme: any;
}) => {
    return editMode ? (
        <input
            type={type}
            value={(form as any)[field] ?? ""}
            onChange={(e) => onChange(field, e.target.value)}
            className="p-1 border rounded text-sm w-full"
            style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                borderColor: theme.palette.divider,
            }}
        />
    ) : (
        <span className="text-sm">{(form as any)[field] ?? "—"}</span>
    );
};

// ✅ Fuera del componente principal
const SelectSN = ({
    field,
    editMode,
    form,
    onChange,
    theme,
}: {
    field: keyof Emisor;
    editMode: boolean;
    form: Emisor;
    onChange: (key: keyof Emisor, value: any) => void;
    theme: any;
}) => {
    return editMode ? (
        <select
            value={(form as any)[field] ?? ""}
            onChange={(e) => onChange(field, e.target.value)}
            className="p-1 border rounded text-sm w-full"
            style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                borderColor: theme.palette.divider,
            }}
        >
            <option value="s">Sí</option>
            <option value="n">No</option>
        </select>
    ) : (
        <span className="text-sm">
            {(form as any)[field] === "s"
                ? "Sí"
                : (form as any)[field] === "n"
                    ? "No"
                    : "—"}
        </span>
    );
};

// ✅ Fuera del componente principal
const Section = ({
    title,
    children,
    theme,
}: {
    title: string;
    children: React.ReactNode;
    theme: any;
}) => (
    <div
        className="p-4 rounded-xl border mb-4"
        style={{
            backgroundColor: theme.palette.background.paper,
            borderColor: theme.palette.divider,
        }}
    >
        <h3 className="font-semibold mb-3">{title}</h3>
        {children}
    </div>
);

const EmisorView = ({ emisor, onUpdate }: Props) => {
    const theme = useTheme();
    const containerRef = useRef<HTMLDivElement | null>(null);

    const [editMode, setEditMode] = useState(false);
    const [form, setForm] = useState<Emisor>(emisor);

    useEffect(() => {
        setForm(emisor);
    }, [emisor]);

    const handleChange = useCallback((key: keyof Emisor, value: any) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    }, []);

    const handleUpdate = useCallback(() => {
        onUpdate?.(form);
        setEditMode(false);
    }, [form, onUpdate]);

    // Props comunes para no repetir
    const shared = { editMode, form, onChange: handleChange, theme };

    return (
        <div
            ref={containerRef}
            className="flex flex-col gap-4 mb-6"
            style={{ overflowAnchor: "none" }}
        >
            {/* HEADER */}
            <div className="flex justify-between items-center">
                <h2 className="font-bold">Configuración del Emisor</h2>
                <div className="flex gap-2">
                    <button
                        onClick={() => setEditMode((s) => !s)}
                        className="px-3 py-1 text-xs border rounded"
                        style={{ borderColor: theme.palette.divider, color: theme.palette.text.primary }}
                    >
                        {editMode ? "Ver" : "Editar"}
                    </button>
                    {editMode && (
                        <button
                            onClick={handleUpdate}
                            className="px-3 py-1 text-xs rounded font-semibold"
                            style={{ backgroundColor: theme.palette.primary.main, color: "#fff" }}
                        >
                            Guardar cambios
                        </button>
                    )}
                </div>
            </div>

            <Section title="1. Configuración del R.U.C." theme={theme}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>RUC: <Input field="ruc" {...shared} /></div>
                    <div>Razón social: <Input field="razon_social" {...shared} /></div>
                    <div>Dirección: <Input field="direccion" {...shared} /></div>
                    <div>Nombre comercial: <Input field="nombre_comercial" {...shared} /></div>
                    <div>Ubigeo: <Input field="ubigeo" {...shared} /></div>
                    <div>País: <Input field="pais" {...shared} /></div>
                    <div>Departamento: <Input field="departamento" {...shared} /></div>
                    <div>Provincia: <Input field="provincia" {...shared} /></div>
                    <div>Distrito: <Input field="distrito" {...shared} /></div>
                </div>
            </Section>

            <Section title="2. Configuración para producción" theme={theme}>
                <div className="space-y-2">
                    <div>Usuario SUNAT: <Input field="usuario_sol" {...shared} /></div>
                    <div>Clave SUNAT: <Input field="clave_sol" type="password" {...shared} /></div>
                    <div>Clave certificado: <Input field="clave_certificado" type="password" {...shared} /></div>
                    <div>Certificado: <Input field="certificado" {...shared} /></div>
                    <div>Celular: <Input field="telefono" {...shared} /></div>
                    <div>Afecto IGV: <SelectSN field="afectoigv" {...shared} /></div>
                    <div>IGV: <Input field="igv" {...shared} /></div>
                    <div>Multi-almacén: <SelectSN field="multialmacen" {...shared} /></div>
                    <div>Client ID: <Input field="client_id" {...shared} /></div>
                    <div>Client Secret: <Input field="secret_id" {...shared} /></div>
                </div>
            </Section>

            <Section title="3. Amazonía" theme={theme}>
                <div className="space-y-2">
                    <div>Bienes Selva: <SelectSN field="bienesSelva" {...shared} /></div>
                    <div>Servicios Selva: <SelectSN field="serviciosSelva" {...shared} /></div>
                </div>
            </Section>

            <Section title="4. Email" theme={theme}>
                <div className="space-y-2">
                    <div>Correo ventas: <Input field="correo_ventas" {...shared} /></div>
                    <div>Correo soporte: <Input field="correo_soporte" {...shared} /></div>
                    <div>Servidor: <Input field="servidor" {...shared} /></div>
                    <div>Contraseña: <Input field="contrasena" type="password" {...shared} /></div>
                    <div>Puerto: <Input field="puerto" {...shared} /></div>
                    <div>Seguridad: <Input field="seguridad" {...shared} /></div>
                    <div>Tipo envío: <Input field="tipo_envio" {...shared} /></div>
                </div>
            </Section>

            <Section title="5. RECAPTCHA" theme={theme}>
                <div className="space-y-2">
                    <div>Clave pública: <Input field="clavePublica" {...shared} /></div>
                    <div>Clave privada: <Input field="clavePrivada" {...shared} /></div>
                </div>
            </Section>

            <Section title="6. API" theme={theme}>
                <div>API Key: <Input field="client_id" {...shared} /></div>
            </Section>

            <Section title="7. Caja" theme={theme}>
                <div>Caja activa: <SelectSN field="caja" {...shared} /></div>
            </Section>

            <Section title="8. Impresora" theme={theme}>
                <div className="space-y-2">
                    <div>IP: <Input field="ipimpresora" {...shared} /></div>
                    <div>Nombre: <Input field="nombreimpresora" {...shared} /></div>
                    <div>Tipo impresión: <Input field="tipoimpresion" {...shared} /></div>
                </div>
            </Section>
        </div>
    );
};

export default memo(EmisorView);