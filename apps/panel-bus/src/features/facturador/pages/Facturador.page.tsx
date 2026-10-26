import { Receipt } from "@mui/icons-material";
import { Tooltip, useTheme } from "@mui/material";
import { useState } from "react";
import { Button } from "../../../ui/buttons/Buttons";
import EmisorView from "../components/EmisorView";
import {
  useEmisor,
  useNewKey,
  usePostProvisor,
  useUpdateEmisor,
  useValidation,
} from "../hooks/facturador.hook";
import IssoVoucherModal from "../modals/issovoucher";
import type { UpdateDtoEmisor } from "../types/update.type";


const FacturadorPage = () => {
  const theme = useTheme();

  const [subdomain, setSubdomain] = useState("");
  const [responseData, setResponseData] = useState<any>(null);
  const [openFacturador, setOpenFacturador] = useState(false);
  const {
    mutate: mutateProvisor,
    isPending: isProvisorPending,
    error,
  } = usePostProvisor();

  const {
    mutate: mutateUpdateEmisor,
    /*  isPending: isUpdateEmisorPending,
     error: errorUpdateEmisor, */
  } = useUpdateEmisor();


  const { mutate: mutateNewKey, isPending: isNewKeyPending } = useNewKey();

  const { data: validation } = useValidation();
  const { data: emisorResponse } = useEmisor();

  const emisor = emisorResponse?.data?.emisor ?? null;
  const panelUrl = emisorResponse?.url ?? null;

  const handleCreateProvisor = () => {
    if (!subdomain.trim()) return;

    mutateProvisor(
      { subdomain: subdomain.trim() },
      {
        onSuccess: (data) => setResponseData(data),
        onError: () => setResponseData(null),
      }
    );
  };

  const handleGenerateNewKey = () => {
    mutateNewKey(undefined, {
      onSuccess: (data) => setResponseData(data),
      onError: () => setResponseData(null),
    });
  };



  const handleUpdateEmisor = (data: any) => {
    console.log("data cruda del form:", data);

    const payload: UpdateDtoEmisor = {
      id_sucursal: data.id ?? data.id_sucursal,
      ruc: data.ruc,
      razon_social: data.razon_social,
      nombre_comercial: data.nombre_comercial,
      direccion: data.direccion,
      telefono: data.telefono,
      pais: data.pais,
      departamento: data.departamento,
      provincia: data.provincia,
      distrito: data.distrito,
      ubigeo: data.ubigeo,
      usuario_sol: data.usuario_sol,
      clave_sol: data.clave_sol,
      clave_certificado: data.clave_certificado,
      certificado: data.certificado,
      afectoigv: data.afectoigv,
      correo_ventas: data.correo_ventas,
      correo_soporte: data.correo_soporte,
      servidor: data.servidor,
      contrasena: data.contrasena,
      puerto: data.puerto,
      seguridad: data.seguridad,
      tipo_envio: data.tipo_envio,
      logo: data.logo,
      igv: data.igv,
      client_id: data.client_id,
      secret_id: data.secret_id,
      conexion: data.conexion ?? "n",
      clavePublica: data.clavePublica,
      clavePrivada: data.clavePrivada,
      claveapi: data.claveapi,
      caja: data.caja,
      ipimpresora: data.ipimpresora,
      nombreimpresora: data.nombreimpresora,
      tipoimpresion: data.tipoimpresion,
      rol: data.rol,
      multialmacen: data.multialmacen,
      // campos requeridos en el DTO que pueden no estar en el form
      tipodoc: data.tipodoc ?? "",
      usuario_prueba: data.usuario_prueba ?? "",
      clave_prueba: data.clave_prueba ?? "",
      certificado_prueba: data.certificado_prueba ?? "",
      modo: data.modo ?? "",
      plantilla: data.plantilla ?? "",
      bienesSelva: data.bienesSelva ?? "n",
      serviciosSelva: data.serviciosSelva ?? "n",
      icbper: data.icbper ?? "",
    };

    console.log("payload enviado:", payload);
    mutateUpdateEmisor(payload);
  };
  const openModalIssueVoucher = () => {
    setOpenFacturador(true);
  }
  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: theme.palette.background.default }}
    >
      {/* HEADER SIN CAMBIOS */}
      <div className="flex items-center gap-4 mb-8">
        <Receipt style={{ fontSize: 46, color: theme.palette.primary.main }} />

        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: theme.palette.text.primary }}
          >
            Facturaciónaa
          </h1>

          <p style={{ color: theme.palette.text.secondary }}>
            Configuración de emisor e integración
          </p>
        </div>

        <div className="ml-auto">
          <div className="ml-auto">
            <Tooltip
              title="Para una mejor gestión, se recomienda usar el panel de configuración"
              arrow
              placement="bottom"
            >
              <button
                onClick={() => {
                  if (!panelUrl) return;
                  window.open(panelUrl, "_blank", "noopener,noreferrer");
                }}
                className="px-4 py-2 rounded-lg font-semibold"
                style={{
                  backgroundColor: theme.palette.secondary.main,
                  color: theme.palette.secondary.contrastText,
                }}
              >
                Ir a Panel
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* EMISOR CON UPDATE */}
      {emisor && (
        <EmisorView emisor={emisor} onUpdate={handleUpdateEmisor} />
      )}
      {/* PROVISOR SIN CAMBIOS */}
      {validation?.validation === false && (
        <div className="flex gap-6 flex-wrap items-start">
          <div
            className="w-full max-w-md p-4 rounded-xl border shadow-sm"
            style={{
              backgroundColor: theme.palette.background.paper,
              borderColor: theme.palette.divider,
            }}
          >
            <h2 className="font-bold mb-4">Provisor</h2>

            <input
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value)}
              className="w-full mt-1 p-2 border rounded-lg"
            />

            <button
              onClick={handleCreateProvisor}
              disabled={isProvisorPending}
              className="mt-4 w-full px-4 py-2 rounded-lg font-semibold"
              style={{
                backgroundColor: theme.palette.primary.main,
                color: "#fff",
              }}
            >
              {isProvisorPending ? "Procesando..." : "Crear provisor"}
            </button>

            {error && (
              <div className="mt-2 text-xs text-red-500">
                {String((error as any)?.message || error)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* API KEY SIN CAMBIOS */}
      <div className="mt-6 mb-6 p-4 flex   justify-between gap-4">
        <button
          onClick={handleGenerateNewKey}
          disabled={isNewKeyPending}
          className="px-4 py-2 rounded-lg font-semibold"
          style={{
            backgroundColor: theme.palette.text.primary,
            color: theme.palette.background.default,
          }}
        >
          {isNewKeyPending ? "Generando..." : "Generar Nueva Api Key"}
        </button>

        <Button onClick={openModalIssueVoucher}>emitir comprobante de pago</Button>
      </div>

      {/* RESPONSE */}
      {responseData && (
        <pre className="mt-6 p-3 text-xs overflow-auto">
          {JSON.stringify(responseData, null, 2)}
        </pre>
      )}

      <IssoVoucherModal openFacturador={openFacturador} setOpenFacturador={setOpenFacturador} />
    </div>
  );
};

export default FacturadorPage;