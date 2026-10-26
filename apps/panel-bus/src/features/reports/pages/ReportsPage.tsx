import { useTheme } from "@mui/material";
import { useState } from "react";
import data from "../data/data.json";
import {
  Receipt,
  Description,
  Article,
  CheckCircle,
  Cancel,
  ArrowBack,
  PictureAsPdf,
  Code,
  Assignment,
  QrCode,
  Download,
  Visibility,
  Search,
} from "@mui/icons-material";
import { Barcode } from "lucide-react";

const ReportsPage = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<"todos" | "facturas" | "boletas">(
    "todos"
  );
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Datos de ejemplo múltiples comprobantes
  const reportsData = data;

  // Filtrar comprobantes según la pestaña activa y término de búsqueda
  const filteredReports = reportsData.filter((report) => {
    // Filtro por pestaña
    if (activeTab === "facturas" && report.tipo !== "factura") return false;
    if (activeTab === "boletas" && report.tipo !== "boleta") return false;

    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        report.serie.toLowerCase().includes(searchLower) ||
        report.numero.toLowerCase().includes(searchLower) ||
        report.tipoComprobante.toLowerCase().includes(searchLower) ||
        report.sunatDescripcion.toLowerCase().includes(searchLower) ||
        report.sunatResponseCode.toLowerCase().includes(searchLower) ||
        `${report.serie}-${report.numero}`.toLowerCase().includes(searchLower)
      );
    }

    return true;
  });

  const getStatusColor = (status: string) => {
    return status === "1"
      ? "text-green-600 border-green-200 bg-green-50"
      : "text-red-600 border-red-200 bg-red-50";
  };

  const getStatusIcon = (status: string) => {
    return status === "1" ? (
      <CheckCircle className="w-4 h-4" />
    ) : (
      <Cancel className="w-4 h-4" />
    );
  };

  const getTipoColor = (tipo: string) => {
    return tipo === "factura"
      ? "bg-purple-100 text-purple-800 border-purple-200"
      : "bg-blue-100 text-blue-800 border-blue-200";
  };

  const getTipoIcon = (tipo: string) => {
    return tipo === "factura" ? (
      <Description className="w-5 h-5" />
    ) : (
      <Receipt className="w-5 h-5" />
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: theme.palette.background.default }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1
                className="text-3xl font-bold mb-2"
                style={{ color: theme.palette.text.primary }}
              >
                Reportes de Comprobantes
              </h1>
              <p
                className="text-lg"
                style={{ color: theme.palette.text.secondary }}
              >
                Gestión de facturas y boletas electrónicas
              </p>
            </div>
            <div className="text-right">
              <div
                className="text-2xl font-bold mb-1"
                style={{ color: theme.palette.text.primary }}
              >
                {reportsData.length}
              </div>
              <div
                className="text-sm"
                style={{ color: theme.palette.text.secondary }}
              >
                Comprobantes totales
              </div>
            </div>
          </div>
        </div>

        {/* Barra de búsqueda y pestañas */}
        <div className="mb-8 space-y-4">
          {/* Barra de búsqueda */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search
                className="w-5 h-5"
                style={{ color: theme.palette.text.secondary }}
              />
            </div>
            <input
              type="text"
              placeholder="Buscar por serie, número, descripción..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
              }}
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                style={{ color: theme.palette.text.secondary }}
              >
                <Cancel className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Pestañas */}
          <div
            className="flex space-x-1 rounded-lg p-1"
            style={{ backgroundColor: theme.palette.background.paper }}
          >
            {[
              {
                key: "todos",
                label: "Todos",
                count: reportsData.length,
                icon: <Article className="w-4 h-4" />,
              },
              {
                key: "facturas",
                label: "Facturas",
                count: reportsData.filter((r) => r.tipo === "factura").length,
                icon: <Description className="w-4 h-4" />,
              },
              {
                key: "boletas",
                label: "Boletas",
                count: reportsData.filter((r) => r.tipo === "boleta").length,
                icon: <Receipt className="w-4 h-4" />,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === tab.key ? "shadow-sm" : "hover:opacity-80"
                }`}
                style={{
                  backgroundColor:
                    activeTab === tab.key
                      ? theme.palette.primary.main
                      : "transparent",
                  color:
                    activeTab === tab.key
                      ? "white"
                      : theme.palette.text.primary,
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    activeTab === tab.key
                      ? "bg-white bg-opacity-20"
                      : "bg-gray-200"
                  }`}
                  style={{ color: theme.palette.text.secondary }}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Información de resultados */}
        {(searchTerm || activeTab !== "todos") && (
          <div className="mb-4 flex items-center justify-between">
            <div
              className="text-sm"
              style={{ color: theme.palette.text.secondary }}
            >
              {searchTerm ? (
                <>
                  Mostrando {filteredReports.length} de {reportsData.length}{" "}
                  comprobantes
                  {searchTerm && (
                    <span>
                      {" "}
                      para "
                      <span
                        className="font-medium"
                        style={{ color: theme.palette.text.primary }}
                      >
                        {searchTerm}
                      </span>
                      "
                    </span>
                  )}
                </>
              ) : (
                `Mostrando ${filteredReports.length} comprobantes`
              )}
            </div>
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="text-sm flex items-center gap-1 hover:underline"
                style={{ color: theme.palette.primary.main }}
              >
                <Cancel className="w-3 h-3" />
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}

        {/* Vista de detalle */}
        {selectedReport ? (
          <div className="space-y-6">
            {/* Botón de volver */}
            <button
              onClick={() => setSelectedReport(null)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{
                color: theme.palette.text.primary,
                backgroundColor: theme.palette.background.paper,
              }}
            >
              <ArrowBack className="w-4 h-4" />
              Volver a la lista
            </button>

            {/* Card de detalle */}
            <div
              className="rounded-xl shadow-lg overflow-hidden"
              style={{
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              {/* Header del detalle */}
              <div
                className="p-6 border-b"
                style={{ borderColor: theme.palette.divider }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-3 rounded-lg ${getTipoColor(
                        selectedReport.tipo
                      )}`}
                    >
                      {getTipoIcon(selectedReport.tipo)}
                    </div>
                    <div>
                      <h2
                        className="text-2xl font-bold mb-1"
                        style={{ color: theme.palette.text.primary }}
                      >
                        {selectedReport.tipoComprobante} {selectedReport.serie}-
                        {selectedReport.numero}
                      </h2>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center gap-1 ${getStatusColor(
                            selectedReport.aceptadaPorSunat
                          )}`}
                        >
                          {getStatusIcon(selectedReport.aceptadaPorSunat)}
                          {selectedReport.aceptadaPorSunat === "1"
                            ? "Aceptado"
                            : "Rechazado"}
                        </span>
                        <span
                          className="text-sm"
                          style={{ color: theme.palette.text.secondary }}
                        >
                          {formatDate(selectedReport.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contenido del detalle */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Columna izquierda */}
                  <div className="space-y-6">
                    {/* Información básica */}
                    <div>
                      <h3
                        className="font-semibold mb-4 text-lg flex items-center gap-2"
                        style={{ color: theme.palette.text.primary }}
                      >
                        <Assignment className="w-5 h-5" />
                        Información del Comprobante
                      </h3>
                      <div className="space-y-3">
                        <div
                          className="flex justify-between items-center py-2 border-b"
                          style={{ borderColor: theme.palette.divider }}
                        >
                          <span style={{ color: theme.palette.text.secondary }}>
                            Serie:
                          </span>
                          <span
                            style={{ color: theme.palette.text.primary }}
                            className="font-medium"
                          >
                            {selectedReport.serie}
                          </span>
                        </div>
                        <div
                          className="flex justify-between items-center py-2 border-b"
                          style={{ borderColor: theme.palette.divider }}
                        >
                          <span style={{ color: theme.palette.text.secondary }}>
                            Número:
                          </span>
                          <span
                            style={{ color: theme.palette.text.primary }}
                            className="font-medium"
                          >
                            {selectedReport.numero}
                          </span>
                        </div>
                        <div
                          className="flex justify-between items-center py-2 border-b"
                          style={{ borderColor: theme.palette.divider }}
                        >
                          <span style={{ color: theme.palette.text.secondary }}>
                            Código Hash:
                          </span>
                          <span
                            style={{ color: theme.palette.text.primary }}
                            className="font-mono text-xs"
                          >
                            {selectedReport.codigoHash}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Estado SUNAT */}
                    <div>
                      <h3
                        className="font-semibold mb-4 text-lg flex items-center gap-2"
                        style={{ color: theme.palette.text.primary }}
                      >
                        <CheckCircle className="w-5 h-5" />
                        Estado SUNAT
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <span
                            style={{ color: theme.palette.text.secondary }}
                            className="text-sm"
                          >
                            Descripción:
                          </span>
                          <p
                            className="mt-1"
                            style={{ color: theme.palette.text.primary }}
                          >
                            {selectedReport.sunatDescripcion}
                          </p>
                        </div>
                        <div
                          className="flex justify-between items-center py-2 border-b"
                          style={{ borderColor: theme.palette.divider }}
                        >
                          <span style={{ color: theme.palette.text.secondary }}>
                            Código Respuesta:
                          </span>
                          <span
                            style={{ color: theme.palette.text.primary }}
                            className="font-medium"
                          >
                            {selectedReport.sunatResponseCode}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Columna derecha */}
                  <div className="space-y-6">
                    {/* Documentos */}
                    <div>
                      <h3
                        className="font-semibold mb-4 text-lg flex items-center gap-2"
                        style={{ color: theme.palette.text.primary }}
                      >
                        <Download className="w-5 h-5" />
                        Documentos
                      </h3>
                      <div className="space-y-2">
                        {[
                          {
                            label: "PDF",
                            href: selectedReport.enlacePdf,
                            icon: <PictureAsPdf className="w-5 h-5" />,
                          },
                          {
                            label: "XML",
                            href: selectedReport.enlaceXml,
                            icon: <Code className="w-5 h-5" />,
                          },
                          {
                            label: "CDR",
                            href: selectedReport.enlaceCdr,
                            icon: <Article className="w-5 h-5" />,
                          },
                        ].map((doc) => (
                          <a
                            key={doc.label}
                            href={doc.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-lg border hover:shadow-sm transition-all duration-200"
                            style={{
                              borderColor: theme.palette.divider,
                              color: theme.palette.text.primary,
                            }}
                          >
                            {doc.icon}
                            <span className="font-medium">Ver {doc.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Códigos */}
                    <div>
                      <h3
                        className="font-semibold mb-4 text-lg flex items-center gap-2"
                        style={{ color: theme.palette.text.primary }}
                      >
                        <QrCode className="w-5 h-5" />
                        Códigos
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <span
                            style={{ color: theme.palette.text.secondary }}
                            className="text-sm flex items-center gap-1"
                          >
                            <Barcode className="w-4 h-4" />
                            Código de Barras:
                          </span>
                          <div
                            className="mt-1 p-3 rounded-lg border"
                            style={{ borderColor: theme.palette.divider }}
                          >
                            <code
                              className="text-sm font-mono break-all"
                              style={{ color: theme.palette.text.primary }}
                            >
                              {selectedReport.codigoBarras}
                            </code>
                          </div>
                        </div>
                        <div>
                          <span
                            style={{ color: theme.palette.text.secondary }}
                            className="text-sm flex items-center gap-1"
                          >
                            <QrCode className="w-4 h-4" />
                            Cadena QR:
                          </span>
                          <div
                            className="mt-1 p-3 rounded-lg border"
                            style={{ borderColor: theme.palette.divider }}
                          >
                            <code
                              className="text-sm font-mono break-all"
                              style={{ color: theme.palette.text.primary }}
                            >
                              {selectedReport.cadenaQR}
                            </code>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Grid de Cards */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                  style={{
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                  onClick={() => setSelectedReport(report)}
                >
                  {/* Header de la card */}
                  <div
                    className="p-5 border-b"
                    style={{ borderColor: theme.palette.divider }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getTipoColor(
                          report.tipo
                        )}`}
                      >
                        {getTipoIcon(report.tipo)}
                        {report.tipo === "factura" ? "FACTURA" : "BOLETA"}
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium border flex items-center gap-1 ${getStatusColor(
                          report.aceptadaPorSunat
                        )}`}
                      >
                        {getStatusIcon(report.aceptadaPorSunat)}
                      </span>
                    </div>
                    <h3
                      className="font-bold text-lg mb-2"
                      style={{ color: theme.palette.text.primary }}
                    >
                      {report.serie}-{report.numero}
                    </h3>
                    <p
                      className="text-sm line-clamp-2"
                      style={{ color: theme.palette.text.secondary }}
                    >
                      {report.sunatDescripcion}
                    </p>
                  </div>

                  {/* Contenido de la card */}
                  <div className="p-5">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span style={{ color: theme.palette.text.secondary }}>
                          Código:
                        </span>
                        <span
                          style={{ color: theme.palette.text.primary }}
                          className="font-medium"
                        >
                          {report.sunatResponseCode}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: theme.palette.text.secondary }}>
                          Fecha:
                        </span>
                        <span
                          style={{ color: theme.palette.text.primary }}
                          className="font-medium"
                        >
                          {formatDate(report.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Acciones rápidas */}
                    <div
                      className="flex gap-2 mt-4 pt-4 border-t"
                      style={{ borderColor: theme.palette.divider }}
                    >
                      <a
                        href={report.enlacePdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 text-center py-2 px-3 text-xs rounded-lg border hover:shadow-sm transition-all flex items-center justify-center gap-1"
                        style={{
                          borderColor: theme.palette.divider,
                          color: theme.palette.text.primary,
                        }}
                      >
                        <PictureAsPdf className="w-3 h-3" />
                        PDF
                      </a>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReport(report);
                        }}
                        className="flex-1 text-center py-2 px-3 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-1"
                      >
                        <Visibility className="w-3 h-3" />
                        Ver más
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Estado vacío */}
            {filteredReports.length === 0 && (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  <Search
                    className="w-16 h-16"
                    style={{ color: theme.palette.text.secondary }}
                  />
                </div>
                <h3
                  className="text-xl font-semibold mb-2"
                  style={{ color: theme.palette.text.primary }}
                >
                  {searchTerm
                    ? "No se encontraron resultados"
                    : "No hay comprobantes"}
                </h3>
                <p style={{ color: theme.palette.text.secondary }}>
                  {searchTerm
                    ? "No hay comprobantes que coincidan con tu búsqueda. Intenta con otros términos."
                    : "No se encontraron comprobantes para la categoría seleccionada"}
                </p>
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Limpiar búsqueda
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
