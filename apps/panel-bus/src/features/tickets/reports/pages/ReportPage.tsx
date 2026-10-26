import { useTheme } from "@mui/material";
import {
  BarChart3,
  Bus,
  Calendar,
  CheckCircle,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  FileText,
  Filter,
  MapPin,
  Package,
  Printer,
  RefreshCw,
  Search,
  Ticket,
  TrendingUp,
  User,
  Users,
  X
} from "lucide-react";
import { useState } from "react";


const ReportPage = () => {
  const theme = useTheme();

  // Estado para filtros de reporte
  const [tipoReporte, setTipoReporte] = useState("ventas");
  const [periodo, setPeriodo] = useState("hoy");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [rutaFiltro, setRutaFiltro] = useState("todas");
  const [cajeroFiltro, setCajeroFiltro] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");

  // Estados para modales
  const [mostrarVistaPrevia, setMostrarVistaPrevia] = useState(false);
  const [mostrarDetallesVenta, setMostrarDetallesVenta] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);
  const [mostrarDetallesCajero, setMostrarDetallesCajero] = useState(false);
  const [cajeroSeleccionado, setCajeroSeleccionado] = useState<any>(null);

  // Datos de ejemplo para reportes
  const ventasEjemplo = [
    {
      id: 1,
      fecha: "2024-11-15",
      ticket: "T-001234",
      cliente: "Carlos Mendoza",
      dni: "87654321",
      ruta: "Lima → Trujillo",
      destino: "Trujillo",
      total: 110.00,
      metodoPago: "efectivo",
      cajero: "Juan Pérez",
      asientos: ["12", "13"],
      encomiendas: 2,
      hora: "10:30 AM",
      estado: "completado"
    },
    {
      id: 2,
      fecha: "2024-11-15",
      ticket: "T-001235",
      cliente: "Ana Torres",
      dni: "12345678",
      ruta: "Arequipa → Cusco",
      destino: "Cusco",
      total: 58.50,
      metodoPago: "tarjeta",
      cajero: "María López",
      asientos: ["5"],
      encomiendas: 0,
      hora: "11:15 AM",
      estado: "completado"
    },
    {
      id: 3,
      fecha: "2024-11-14",
      ticket: "T-001236",
      cliente: "Luis Vargas",
      dni: "23456789",
      ruta: "Piura → Chiclayo",
      destino: "Chiclayo",
      total: 95.00,
      metodoPago: "efectivo",
      cajero: "Juan Pérez",
      asientos: ["8", "9", "10"],
      encomiendas: 1,
      hora: "09:45 AM",
      estado: "completado"
    },
    {
      id: 4,
      fecha: "2024-11-14",
      ticket: "T-001237",
      cliente: "Sofía Gómez",
      dni: "34567890",
      ruta: "Iquitos → Tarapoto",
      destino: "Tarapoto",
      total: 145.00,
      metodoPago: "yape",
      cajero: "Carlos Ruiz",
      asientos: ["15"],
      encomiendas: 3,
      hora: "02:20 PM",
      estado: "cancelado"
    },
  ];

  const rutas = ["Lima → Trujillo", "Arequipa → Cusco", "Piura → Chiclayo", "Iquitos → Tarapoto", "Tacna → Moquegua"];
  const cajeros = [
    { nombre: "Juan Pérez", ventas: 12, total: 2450.00, promedio: 204.17, eficiencia: "95%" },
    { nombre: "María López", ventas: 8, total: 1580.50, promedio: 197.56, eficiencia: "88%" },
    { nombre: "Carlos Ruiz", ventas: 10, total: 1890.00, promedio: 189.00, eficiencia: "92%" }
  ];

  // Filtrar ventas
  const ventasFiltradas = ventasEjemplo.filter(venta => {
    const matchesSearch =
      venta.ticket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      venta.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      venta.dni.includes(searchTerm);

    const matchesRuta = rutaFiltro === "todas" || venta.ruta === rutaFiltro;
    const matchesCajero = cajeroFiltro === "todos" || venta.cajero === cajeroFiltro;

    return matchesSearch && matchesRuta && matchesCajero;
  });

  // Calcular estadísticas
  const calcularEstadisticas = () => {
    const datos = ventasFiltradas;

    const totalVentas = datos.length;
    const totalIngresos = datos.reduce((sum, v) => sum + v.total, 0);
    const promedioVenta = totalVentas > 0 ? totalIngresos / totalVentas : 0;

    // Ventas por método de pago
    const ventasPorMetodo = datos.reduce((acc, v) => {
      acc[v.metodoPago] = (acc[v.metodoPago] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Ventas por ruta
    const ventasPorRuta = datos.reduce((acc, v) => {
      acc[v.ruta] = (acc[v.ruta] || 0) + v.total;
      return acc;
    }, {} as Record<string, number>);

    // Ventas por cajero
    const ventasPorCajero = datos.reduce((acc, v) => {
      acc[v.cajero] = (acc[v.cajero] || 0) + v.total;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalVentas,
      totalIngresos,
      promedioVenta,
      ventasPorMetodo,
      ventasPorRuta,
      ventasPorCajero
    };
  };

  const estadisticas = calcularEstadisticas();

  // Formatear moneda
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(amount);
  };

  // Formatear porcentaje
  const formatPercent = (value: number, total: number) => {
    return ((value / total) * 100).toFixed(1) + '%';
  };

  // Generar reporte
  const generarReporte = () => {

    setMostrarVistaPrevia(true);
  };

  // Exportar a PDF
  const exportarPDF = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Reporte de Ventas</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              h1 { color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f4f4f4; }
              .total { font-weight: bold; color: #2196F3; }
            </style>
          </head>
          <body>
            <h1>Reporte de Ventas</h1>
            <p>Generado: ${new Date().toLocaleString()}</p>
            <table>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Cliente</th>
                  <th>Ruta</th>
                  <th>Fecha</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${ventasFiltradas.map(v => `
                  <tr>
                    <td>${v.ticket}</td>
                    <td>${v.cliente}</td>
                    <td>${v.ruta}</td>
                    <td>${v.fecha}</td>
                    <td>${formatCurrency(v.total)}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="4" style="text-align: right; font-weight: bold;">Total:</td>
                  <td class="total">${formatCurrency(estadisticas.totalIngresos)}</td>
                </tr>
              </tfoot>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Exportar a Excel
  const exportarExcel = () => {
    const headers = ["Ticket", "Cliente", "DNI", "Ruta", "Fecha", "Hora", "Total", "Método Pago", "Cajero", "Estado"];
    const csvData = ventasFiltradas.map(v => [
      v.ticket,
      v.cliente,
      v.dni,
      v.ruta,
      v.fecha,
      v.hora,
      v.total,
      v.metodoPago,
      v.cajero,
      v.estado
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_ventas_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Resetear filtros
  const resetFiltros = () => {
    setTipoReporte("ventas");
    setPeriodo("hoy");
    setFechaInicio("");
    setFechaFin("");
    setRutaFiltro("todas");
    setCajeroFiltro("todos");
    setSearchTerm("");
  };

  // Ver detalles de venta
  const verDetallesVenta = (venta: any) => {
    setVentaSeleccionada(venta);
    setMostrarDetallesVenta(true);
  };

  // Ver detalles de cajero
  const verDetallesCajero = (cajero: any) => {
    setCajeroSeleccionado(cajero);
    setMostrarDetallesCajero(true);
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="p-6 space-y-6" style={{ color: theme.palette.text.primary }}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Reportes y Estadísticas</h1>
          <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
            Análisis detallado de ventas y rendimiento
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={generarReporte}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white"
            style={{ backgroundColor: theme.palette.primary.main }}
          >
            <FileText size={18} />
            Generar Reporte
          </button>
        </div>
      </div>

      {/* Filtros de reporte */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl p-6"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-3">
            <Filter size={20} />
            Configurar Reporte
          </h2>

          <div className="space-y-6">
            {/* Búsqueda */}
            <div>
              <label className="block text-sm font-medium mb-2">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2"
                  size={18}
                  style={{ color: theme.palette.text.secondary }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ticket, cliente o DNI..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg"
                  style={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                />
              </div>
            </div>

            {/* Tipo de reporte */}
            <div>
              <label className="block text-sm font-medium mb-3">Tipo de Reporte</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "ventas", label: "Ventas", icon: DollarSign },
                  { id: "clientes", label: "Clientes", icon: Users },
                  { id: "rutas", label: "Rutas", icon: MapPin },
                  { id: "cajeros", label: "Cajeros", icon: CreditCard }
                ].map((tipo) => (
                  <button
                    key={tipo.id}
                    onClick={() => setTipoReporte(tipo.id)}
                    className={`p-4 rounded-lg text-center transition-all ${tipoReporte === tipo.id ? "ring-2" : ""}`}
                    style={{
                      backgroundColor: tipoReporte === tipo.id
                        ? theme.palette.primary.main + "20"
                        : theme.palette.action.hover,
                      border: `1px solid ${tipoReporte === tipo.id
                        ? theme.palette.primary.main
                        : theme.palette.divider}`
                    }}
                  >
                    <tipo.icon size={20} className="mx-auto mb-2"
                      style={{
                        color: tipoReporte === tipo.id
                          ? theme.palette.primary.main
                          : theme.palette.text.secondary
                      }} />
                    <span className="text-sm font-medium">{tipo.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Período */}
            <div>
              <label className="block text-sm font-medium mb-3">Período</label>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { id: "hoy", label: "Hoy" },
                  { id: "ayer", label: "Ayer" },
                  { id: "semana", label: "Esta semana" },
                  { id: "mes", label: "Este mes" }
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPeriodo(p.id)}
                    className={`py-2 rounded-lg text-sm ${periodo === p.id ? "font-bold" : ""}`}
                    style={{
                      backgroundColor: periodo === p.id
                        ? theme.palette.primary.main
                        : theme.palette.action.hover,
                      color: periodo === p.id ? "white" : theme.palette.text.primary
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fechas personalizadas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Fecha Inicio</label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg"
                  style={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Fecha Fin</label>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg"
                  style={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                />
              </div>
            </div>

            {/* Filtros adicionales */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Ruta</label>
                <select
                  value={rutaFiltro}
                  onChange={(e) => setRutaFiltro(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg"
                  style={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                >
                  <option value="todas">Todas las rutas</option>
                  {rutas.map(ruta => (
                    <option key={ruta} value={ruta}>{ruta}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Cajero</label>
                <select
                  value={cajeroFiltro}
                  onChange={(e) => setCajeroFiltro(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg"
                  style={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                >
                  <option value="todos">Todos los cajeros</option>
                  {cajeros.map(cajero => (
                    <option key={cajero.nombre} value={cajero.nombre}>{cajero.nombre}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={resetFiltros}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.action.hover,
                  color: theme.palette.text.primary
                }}
              >
                <RefreshCw size={16} />
                Reiniciar
              </button>
              <button
                onClick={generarReporte}
                className="flex-1 px-4 py-2 rounded-lg font-medium text-white"
                style={{ backgroundColor: theme.palette.primary.main }}
              >
                Aplicar Filtros
              </button>
            </div>
          </div>
        </div>

        {/* Resumen estadístico */}
        <div className="rounded-xl p-6"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-3">
            <BarChart3 size={20} />
            Resumen Estadístico
          </h2>

          <div className="space-y-6">
            {/* Estadísticas principales */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg"
                style={{ backgroundColor: theme.palette.action.hover }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Total Ventas
                    </p>
                    <p className="text-2xl font-bold">{estadisticas.totalVentas}</p>
                  </div>
                  <div className="p-2 rounded-full bg-blue-500/10">
                    <DollarSign className="text-blue-500" size={20} />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg"
                style={{ backgroundColor: theme.palette.action.hover }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Ingresos Totales
                    </p>
                    <p className="text-2xl font-bold">{formatCurrency(estadisticas.totalIngresos)}</p>
                  </div>
                  <div className="p-2 rounded-full bg-green-500/10">
                    <TrendingUp className="text-green-500" size={20} />
                  </div>
                </div>
              </div>
            </div>

            {/* Métodos de pago */}
            <div>
              <h3 className="font-medium mb-3">Distribución por Método de Pago</h3>
              <div className="space-y-2">
                {Object.entries(estadisticas.ventasPorMetodo).map(([metodo, cantidad]) => (
                  <div key={metodo} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard size={14} style={{ color: theme.palette.text.secondary }} />
                      <span className="capitalize">{metodo}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 rounded-full overflow-hidden"
                        style={{ backgroundColor: theme.palette.action.hover }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: formatPercent(cantidad, estadisticas.totalVentas),
                            backgroundColor: metodo === "efectivo" ? "#10B981" :
                              metodo === "tarjeta" ? "#3B82F6" : "#8B5CF6"
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium w-12 text-right">
                        {formatPercent(cantidad, estadisticas.totalVentas)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rutas más populares */}
            <div>
              <h3 className="font-medium mb-3">Rutas Más Populares</h3>
              <div className="space-y-3">
                {Object.entries(estadisticas.ventasPorRuta)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 3)
                  .map(([ruta, total], index) => (
                    <div key={ruta} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? "bg-yellow-500/20 text-yellow-600" :
                          index === 1 ? "bg-gray-500/20 text-gray-600" :
                            "bg-orange-500/20 text-orange-600"
                          }`}>
                          {index + 1}
                        </div>
                        <span className="text-sm">{ruta.split('→')[1].trim()}</span>
                      </div>
                      <span className="font-medium" style={{ color: theme.palette.primary.main }}>
                        {formatCurrency(total)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Botones de exportación */}
            <div className="grid grid-cols-2 gap-3 pt-4">
              <button
                onClick={exportarPDF}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.error.main + '20',
                  color: theme.palette.error.main
                }}
              >
                <FileText size={18} />
                Exportar PDF
              </button>
              <button
                onClick={exportarExcel}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.success.main + '20',
                  color: theme.palette.success.main
                }}
              >
                <Download size={18} />
                Exportar Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos y tablas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de ventas por día */}
        <div className="rounded-xl p-6"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Ventas por Día</h2>
            <button
              onClick={() => setMostrarVistaPrevia(true)}
              className="text-sm flex items-center gap-1"
              style={{ color: theme.palette.primary.main }}
            >
              <Eye size={14} />
              Vista previa
            </button>
          </div>

          <div className="space-y-4">
            {[
              { dia: "Lun", ventas: 2450, porcentaje: 85 },
              { dia: "Mar", ventas: 3120, porcentaje: 100 },
              { dia: "Mié", ventas: 2780, porcentaje: 90 },
              { dia: "Jue", ventas: 1890, porcentaje: 65 },
              { dia: "Vie", ventas: 3560, porcentaje: 95 },
              { dia: "Sáb", ventas: 4210, porcentaje: 100 },
              { dia: "Dom", ventas: 3890, porcentaje: 92 }
            ].map((dia) => (
              <div key={dia.dia} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">{dia.dia}</span>
                  <span style={{ color: theme.palette.text.secondary }}>
                    {formatCurrency(dia.ventas)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                      style={{ width: `${dia.porcentaje}%` }}
                    ></div>
                  </div>
                  <span className="text-sm w-10 text-right">{dia.porcentaje}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desempeño de cajeros */}
        <div className="rounded-xl p-6"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Desempeño por Cajero</h2>
            <button className="text-sm flex items-center gap-1"
              style={{ color: theme.palette.primary.main }}
              onClick={() => setMostrarVistaPrevia(true)}>
              <Eye size={14} />
              Ver ranking
            </button>
          </div>

          <div className="space-y-4">
            {cajeros.map((cajero, index) => (
              <div key={cajero.nombre} className="p-4 rounded-lg"
                style={{ backgroundColor: theme.palette.action.hover }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: theme.palette.primary.main + '20' }}>
                      <Users size={20} style={{ color: theme.palette.primary.main }} />
                    </div>
                    <div>
                      <p className="font-medium">{cajero.nombre}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        {index === 0 ? "🥇 Líder en ventas" :
                          index === 1 ? "🥈 Segundo lugar" :
                            "🥉 Tercer lugar"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg" style={{ color: theme.palette.primary.main }}>
                      {formatCurrency(cajero.total)}
                    </p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      {Math.round((cajero.total / estadisticas.totalIngresos) * 100)}% del total
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <CheckCircle size={12} className="text-green-500" />
                      <span style={{ color: theme.palette.text.secondary }}>Ventas:</span>
                      <span className="font-medium">{cajero.ventas}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign size={12} style={{ color: theme.palette.text.secondary }} />
                      <span style={{ color: theme.palette.text.secondary }}>Promedio:</span>
                      <span className="font-medium">{formatCurrency(cajero.promedio)}</span>
                    </span>
                  </div>
                  <button
                    onClick={() => verDetallesCajero(cajero)}
                    className="text-xs px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: theme.palette.primary.main + '20',
                      color: theme.palette.primary.main
                    }}>
                    Ver detalle
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabla detallada */}
      <div className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`
        }}>
        <div className="p-6 border-b"
          style={{ borderColor: theme.palette.divider }}>
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Detalle de Ventas</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMostrarVistaPrevia(true)}
                className="text-sm flex items-center gap-1"
                style={{ color: theme.palette.primary.main }}
              >
                <Eye size={16} />
                Vista previa
              </button>
              <button
                onClick={() => window.print()}
                className="text-sm flex items-center gap-1"
                style={{ color: theme.palette.primary.main }}
              >
                <Printer size={16} />
                Imprimir
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{
                backgroundColor: theme.palette.action.hover,
                borderBottom: `1px solid ${theme.palette.divider}`
              }}>
                <th className="text-left p-4 font-medium">Fecha</th>
                <th className="text-left p-4 font-medium">Ticket</th>
                <th className="text-left p-4 font-medium">Cliente</th>
                <th className="text-left p-4 font-medium">Ruta</th>
                <th className="text-left p-4 font-medium">Total</th>
                <th className="text-left p-4 font-medium">Método Pago</th>
                <th className="text-left p-4 font-medium">Cajero</th>
                <th className="text-left p-4 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventasFiltradas.map((venta) => (
                <tr key={venta.id}
                  className="hover:bg-opacity-50 transition-colors"
                  style={{
                    borderBottom: `1px solid ${theme.palette.divider}`
                  }}>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} style={{ color: theme.palette.text.secondary }} />
                      <span>{formatDate(venta.fecha)}</span>
                    </div>
                  </td>
                  <td className="p-4 font-mono font-medium">{venta.ticket}</td>
                  <td className="p-4">{venta.cliente}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} style={{ color: theme.palette.text.secondary }} />
                      <span>{venta.ruta}</span>
                    </div>
                  </td>
                  <td className="p-4 font-bold" style={{ color: theme.palette.primary.main }}>
                    {formatCurrency(venta.total)}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${venta.metodoPago === "efectivo"
                      ? "bg-green-500/20 text-green-600"
                      : venta.metodoPago === "tarjeta"
                        ? "bg-blue-500/20 text-blue-600"
                        : "bg-purple-500/20 text-purple-600"
                      }`}>
                      <CreditCard size={10} />
                      {venta.metodoPago}
                    </span>
                  </td>
                  <td className="p-4">{venta.cajero}</td>
                  <td className="p-4">
                    <button
                      onClick={() => verDetallesVenta(venta)}
                      className="flex items-center gap-1 text-sm px-3 py-1 rounded-lg"
                      style={{
                        backgroundColor: theme.palette.info.main + '20',
                        color: theme.palette.info.main
                      }}
                    >
                      <Eye size={14} />
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Resumen del reporte */}
        <div className="p-6 border-t"
          style={{
            backgroundColor: theme.palette.action.hover,
            borderColor: theme.palette.divider
          }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg"
              style={{ backgroundColor: theme.palette.background.paper }}>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                Periodo del reporte
              </p>
              <p className="font-medium">
                {periodo === "hoy" ? "Hoy" :
                  periodo === "ayer" ? "Ayer" :
                    periodo === "semana" ? "Esta semana" :
                      "Este mes"}
              </p>
            </div>
            <div className="p-4 rounded-lg"
              style={{ backgroundColor: theme.palette.background.paper }}>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                Ventas incluidas
              </p>
              <p className="font-medium">{estadisticas.totalVentas} transacciones</p>
            </div>
            <div className="p-4 rounded-lg"
              style={{ backgroundColor: theme.palette.background.paper }}>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                Ingresos totales
              </p>
              <p className="font-bold text-lg" style={{ color: theme.palette.primary.main }}>
                {formatCurrency(estadisticas.totalIngresos)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de vista previa del reporte */}
      {mostrarVistaPrevia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-4xl rounded-xl"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary
            }}>
            {/* Header del modal */}
            <div className="flex justify-between items-center p-6 border-b"
              style={{ borderColor: theme.palette.divider }}>
              <div>
                <h2 className="text-xl font-bold">Vista Previa del Reporte</h2>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  Reporte de ventas generado el {new Date().toLocaleDateString('es-PE')}
                </p>
              </div>
              <button
                onClick={() => setMostrarVistaPrevia(false)}
                className="p-2 rounded-lg hover:bg-opacity-20 transition-colors"
                style={{
                  backgroundColor: theme.palette.action.hover,
                  color: theme.palette.text.primary
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-6">
                {/* Resumen del reporte */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Tipo de reporte
                    </p>
                    <p className="font-medium capitalize">{tipoReporte}</p>
                  </div>
                  <div className="p-4 rounded-lg"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Período
                    </p>
                    <p className="font-medium capitalize">{periodo}</p>
                  </div>
                </div>

                {/* Estadísticas principales */}
                <div>
                  <h3 className="font-semibold mb-4">Estadísticas Principales</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg text-center"
                      style={{ backgroundColor: theme.palette.action.hover }}>
                      <p className="text-2xl font-bold">{estadisticas.totalVentas}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Total Ventas
                      </p>
                    </div>
                    <div className="p-4 rounded-lg text-center"
                      style={{ backgroundColor: theme.palette.action.hover }}>
                      <p className="text-2xl font-bold">{formatCurrency(estadisticas.totalIngresos)}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ingresos Totales
                      </p>
                    </div>
                    <div className="p-4 rounded-lg text-center"
                      style={{ backgroundColor: theme.palette.action.hover }}>
                      <p className="text-2xl font-bold">{formatCurrency(estadisticas.promedioVenta)}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Promedio por Venta
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tabla de ventas */}
                <div>
                  <h3 className="font-semibold mb-4">Detalle de Ventas</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr style={{
                          backgroundColor: theme.palette.action.hover,
                          borderBottom: `1px solid ${theme.palette.divider}`
                        }}>
                          <th className="text-left p-3 font-medium">Ticket</th>
                          <th className="text-left p-3 font-medium">Cliente</th>
                          <th className="text-left p-3 font-medium">Ruta</th>
                          <th className="text-left p-3 font-medium">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ventasFiltradas.slice(0, 5).map((venta) => (
                          <tr key={venta.id}
                            style={{
                              borderBottom: `1px solid ${theme.palette.divider}`
                            }}>
                            <td className="p-3 font-mono">{venta.ticket}</td>
                            <td className="p-3">{venta.cliente}</td>
                            <td className="p-3">{venta.ruta}</td>
                            <td className="p-3 font-bold" style={{ color: theme.palette.primary.main }}>
                              {formatCurrency(venta.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {ventasFiltradas.length > 5 && (
                    <p className="text-sm text-center mt-3" style={{ color: theme.palette.text.secondary }}>
                      ... y {ventasFiltradas.length - 5} ventas más
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer del modal */}
            <div className="flex justify-end gap-3 p-6 border-t"
              style={{ borderColor: theme.palette.divider }}>
              <button
                onClick={() => setMostrarVistaPrevia(false)}
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.action.hover,
                  color: theme.palette.text.primary
                }}
              >
                Cerrar
              </button>
              <button
                onClick={exportarPDF}
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.primary.main,
                  color: "white"
                }}
              >
                <Printer className="inline mr-2" size={16} />
                Imprimir Reporte
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalles de venta */}
      {mostrarDetallesVenta && ventaSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl rounded-xl"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary
            }}>
            {/* Header del modal */}
            <div className="flex justify-between items-center p-6 border-b"
              style={{ borderColor: theme.palette.divider }}>
              <div className="flex items-center gap-3">
                <Ticket size={24} style={{ color: theme.palette.primary.main }} />
                <div>
                  <h2 className="text-xl font-bold">Detalles de Venta</h2>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    Ticket: {ventaSeleccionada.ticket}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMostrarDetallesVenta(false)}
                className="p-2 rounded-lg hover:bg-opacity-20 transition-colors"
                style={{
                  backgroundColor: theme.palette.action.hover,
                  color: theme.palette.text.primary
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 space-y-6">
              {/* Información general */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <User size={18} />
                    Información del Cliente
                  </h3>
                  <div className="space-y-3 p-4 rounded-lg"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <div className="flex justify-between">
                      <span style={{ color: theme.palette.text.secondary }}>Nombre:</span>
                      <span className="font-medium">{ventaSeleccionada.cliente}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: theme.palette.text.secondary }}>DNI:</span>
                      <span>{ventaSeleccionada.dni}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Calendar size={18} />
                    Información de Venta
                  </h3>
                  <div className="space-y-3 p-4 rounded-lg"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <div className="flex justify-between">
                      <span style={{ color: theme.palette.text.secondary }}>Fecha:</span>
                      <span>{formatDate(ventaSeleccionada.fecha)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: theme.palette.text.secondary }}>Hora:</span>
                      <span>{ventaSeleccionada.hora}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: theme.palette.text.secondary }}>Cajero:</span>
                      <span>{ventaSeleccionada.cajero}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detalles del viaje */}
              <div>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Bus size={18} />
                  Detalles del Viaje
                </h3>
                <div className="p-4 rounded-lg"
                  style={{ backgroundColor: theme.palette.action.hover }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-center flex-1">
                      <p className="font-bold text-lg">{ventaSeleccionada.ruta.split('→')[0].trim()}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>Origen</p>
                    </div>
                    <div className="mx-4">
                      <div className="w-16 h-1 rounded-full"
                        style={{ backgroundColor: theme.palette.divider }}></div>
                      <p className="text-xs text-center mt-1" style={{ color: theme.palette.text.secondary }}>
                        →
                      </p>
                    </div>
                    <div className="text-center flex-1">
                      <p className="font-bold text-lg">{ventaSeleccionada.ruta.split('→')[1].trim()}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>Destino</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detalles de asientos y encomiendas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Users size={18} />
                    Asientos Reservados
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {ventaSeleccionada.asientos.map((asiento: string, index: number) => (
                      <div key={index}
                        className="w-10 h-10 rounded-lg flex items-center justify-center font-bold"
                        style={{
                          backgroundColor: theme.palette.primary.main,
                          color: "white"
                        }}>
                        {asiento}
                      </div>
                    ))}
                  </div>
                </div>

                {ventaSeleccionada.encomiendas > 0 && (
                  <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Package size={18} />
                      Encomiendas
                    </h3>
                    <div className="p-4 rounded-lg"
                      style={{ backgroundColor: theme.palette.action.hover }}>
                      <div className="flex items-center justify-between">
                        <span>Cantidad:</span>
                        <span className="font-bold">{ventaSeleccionada.encomiendas} paquete(s)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Resumen de pago */}
              <div>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <CreditCard size={18} />
                  Resumen de Pago
                </h3>
                <div className="p-4 rounded-lg space-y-3"
                  style={{
                    backgroundColor: theme.palette.action.hover,
                    border: `1px solid ${theme.palette.divider}`
                  }}>
                  <div className="flex justify-between font-bold text-lg">
                    <span>TOTAL:</span>
                    <span style={{ color: theme.palette.primary.main }}>
                      {formatCurrency(ventaSeleccionada.total)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm pt-2">
                    <span>Método de pago:</span>
                    <span className="capitalize">{ventaSeleccionada.metodoPago}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Estado:</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${ventaSeleccionada.estado === "completado"
                      ? "bg-green-500/20 text-green-600"
                      : ventaSeleccionada.estado === "pendiente"
                        ? "bg-yellow-500/20 text-yellow-600"
                        : "bg-red-500/20 text-red-600"
                      }`}>
                      {ventaSeleccionada.estado}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer del modal */}
            <div className="flex justify-end gap-3 p-6 border-t"
              style={{ borderColor: theme.palette.divider }}>
              <button
                onClick={() => setMostrarDetallesVenta(false)}
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.action.hover,
                  color: theme.palette.text.primary
                }}
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  alert(`Reimprimiendo ticket: ${ventaSeleccionada.ticket}`);
                }}
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.primary.main,
                  color: "white"
                }}
              >
                <Printer className="inline mr-2" size={16} />
                Reimprimir Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalles de cajero */}
      {mostrarDetallesCajero && cajeroSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md rounded-xl"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary
            }}>
            {/* Header del modal */}
            <div className="flex justify-between items-center p-6 border-b"
              style={{ borderColor: theme.palette.divider }}>
              <div className="flex items-center gap-3">
                <Users size={24} style={{ color: theme.palette.primary.main }} />
                <div>
                  <h2 className="text-xl font-bold">Desempeño del Cajero</h2>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    {cajeroSeleccionado.nombre}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMostrarDetallesCajero(false)}
                className="p-2 rounded-lg hover:bg-opacity-20 transition-colors"
                style={{
                  backgroundColor: theme.palette.action.hover,
                  color: theme.palette.text.primary
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 space-y-6">
              {/* Estadísticas del cajero */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg text-center"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <p className="text-2xl font-bold">{cajeroSeleccionado.ventas}</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Ventas Totales
                    </p>
                  </div>
                  <div className="p-4 rounded-lg text-center"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <p className="text-2xl font-bold">{formatCurrency(cajeroSeleccionado.total)}</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Ingresos Generados
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg text-center"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <p className="text-2xl font-bold">{formatCurrency(cajeroSeleccionado.promedio)}</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Promedio por Venta
                    </p>
                  </div>
                  <div className="p-4 rounded-lg text-center"
                    style={{ backgroundColor: theme.palette.action.hover }}>
                    <p className="text-2xl font-bold">{cajeroSeleccionado.eficiencia}</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      Eficiencia
                    </p>
                  </div>
                </div>
              </div>

              {/* Ventas recientes del cajero */}
              <div>
                <h3 className="font-semibold mb-4">Ventas Recientes</h3>
                <div className="space-y-2">
                  {ventasFiltradas
                    .filter(v => v.cajero === cajeroSeleccionado.nombre)
                    .slice(0, 3)
                    .map((venta) => (
                      <div key={venta.id}
                        className="p-3 rounded-lg flex justify-between items-center"
                        style={{ backgroundColor: theme.palette.action.hover }}>
                        <div>
                          <p className="font-medium">{venta.ticket}</p>
                          <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                            {venta.cliente} • {venta.ruta}
                          </p>
                        </div>
                        <span className="font-bold" style={{ color: theme.palette.primary.main }}>
                          {formatCurrency(venta.total)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Footer del modal */}
            <div className="flex justify-end gap-3 p-6 border-t"
              style={{ borderColor: theme.palette.divider }}>
              <button
                onClick={() => setMostrarDetallesCajero(false)}
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: theme.palette.primary.main,
                  color: "white"
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportPage;