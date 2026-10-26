import { useTheme } from "@mui/material";
import {
  Bus,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  Download, Eye,
  FileText, MapPin,
  Package,
  Printer,
  RefreshCw,
  Search,
  Ticket,
  User,
  Users,
  X,
  XCircle
} from "lucide-react";
import { useState } from "react";


const PassagesPage = () => {
  const theme = useTheme();

  // Estado para filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [destinoFiltro, setDestinoFiltro] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [metodoPagoFiltro, setMetodoPagoFiltro] = useState("todos");
  const [soloHoy, setSoloHoy] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);
  const [mostrarDetalles, setMostrarDetalles] = useState(false);
  const [ordenarPor, setOrdenarPor] = useState("fecha_desc");

  // Datos de ejemplo de ventas
  const [ventas/* , setVentas */] = useState([
    {
      id: 1,
      ticket: "T-001234",
      cliente: "Carlos Mendoza",
      dni: "87654321",
      ruta: "Lima → Trujillo",
      destino: "Trujillo",
      fecha: "2024-11-15",
      hora: "10:30 AM",
      asientos: ["12", "13"],
      encomiendas: 2,
      total: 110.00,
      metodoPago: "efectivo",
      estado: "completado",
      cajero: "Juan Pérez"
    },
    {
      id: 2,
      ticket: "T-001235",
      cliente: "Ana Torres",
      dni: "12345678",
      ruta: "Arequipa → Cusco",
      destino: "Cusco",
      fecha: "2024-11-15",
      hora: "11:15 AM",
      asientos: ["5"],
      encomiendas: 0,
      total: 58.50,
      metodoPago: "tarjeta",
      estado: "completado",
      cajero: "María López"
    },
    {
      id: 3,
      ticket: "T-001236",
      cliente: "Luis Vargas",
      dni: "23456789",
      ruta: "Piura → Chiclayo",
      destino: "Chiclayo",
      fecha: "2024-11-14",
      hora: "09:45 AM",
      asientos: ["8", "9", "10"],
      encomiendas: 1,
      total: 95.00,
      metodoPago: "efectivo",
      estado: "completado",
      cajero: "Juan Pérez"
    },
    {
      id: 4,
      ticket: "T-001237",
      cliente: "Sofía Gómez",
      dni: "34567890",
      ruta: "Iquitos → Tarapoto",
      destino: "Tarapoto",
      fecha: "2024-11-14",
      hora: "02:20 PM",
      asientos: ["15"],
      encomiendas: 3,
      total: 145.00,
      metodoPago: "yape",
      estado: "cancelado",
      cajero: "Carlos Ruiz"
    },
    {
      id: 5,
      ticket: "T-001238",
      cliente: "Pedro Ruiz",
      dni: "45678901",
      ruta: "Tacna → Moquegua",
      destino: "Moquegua",
      fecha: "2024-11-13",
      hora: "01:05 PM",
      asientos: ["22", "23"],
      encomiendas: 0,
      total: 57.00,
      metodoPago: "efectivo",
      estado: "completado",
      cajero: "María López"
    },
    {
      id: 6,
      ticket: "T-001239",
      cliente: "María López",
      dni: "56789012",
      ruta: "Ica → Nazca",
      destino: "Nazca",
      fecha: "2024-11-13",
      hora: "04:30 PM",
      asientos: ["7"],
      encomiendas: 1,
      total: 40.00,
      metodoPago: "tarjeta",
      estado: "completado",
      cajero: "Juan Pérez"
    },
    {
      id: 7,
      ticket: "T-001240",
      cliente: "Jorge Silva",
      dni: "67890123",
      ruta: "Lima → Trujillo",
      destino: "Trujillo",
      fecha: "2024-11-12",
      hora: "08:15 AM",
      asientos: ["3", "4"],
      encomiendas: 0,
      total: 90.00,
      metodoPago: "efectivo",
      estado: "completado",
      cajero: "Carlos Ruiz"
    },
    {
      id: 8,
      ticket: "T-001241",
      cliente: "Carmen Díaz",
      dni: "78901234",
      ruta: "Arequipa → Cusco",
      destino: "Cusco",
      fecha: "2024-11-12",
      hora: "03:45 PM",
      asientos: ["18"],
      encomiendas: 2,
      total: 78.50,
      metodoPago: "yape",
      estado: "pendiente",
      cajero: "María López"
    }
  ]);

  // Obtener destinos únicos para filtro
  const destinosUnicos = Array.from(new Set(ventas.map(v => v.destino)));

  // Filtrar ventas
  const ventasFiltradas = ventas.filter(venta => {
    // Filtro por búsqueda
    const matchesSearch =
      venta.ticket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      venta.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      venta.dni.includes(searchTerm);

    // Filtro por fechas
    let matchesFecha = true;
    if (fechaDesde && venta.fecha < fechaDesde) matchesFecha = false;
    if (fechaHasta && venta.fecha > fechaHasta) matchesFecha = false;

    // Filtro solo hoy
    if (soloHoy) {
      const hoy = new Date().toISOString().split('T')[0];
      matchesFecha = venta.fecha === hoy;
    }

    // Filtro por destino
    const matchesDestino = !destinoFiltro || venta.destino === destinoFiltro;

    // Filtro por estado
    const matchesEstado = estadoFiltro === "todos" || venta.estado === estadoFiltro;

    // Filtro por método de pago
    const matchesMetodoPago = metodoPagoFiltro === "todos" || venta.metodoPago === metodoPagoFiltro;

    return matchesSearch && matchesFecha && matchesDestino && matchesEstado && matchesMetodoPago;
  });

  // Ordenar ventas
  const ventasOrdenadas = [...ventasFiltradas].sort((a, b) => {
    switch (ordenarPor) {
      case "fecha_desc":
        return new Date(b.fecha + ' ' + b.hora).getTime() - new Date(a.fecha + ' ' + a.hora).getTime();
      case "fecha_asc":
        return new Date(a.fecha + ' ' + a.hora).getTime() - new Date(b.fecha + ' ' + b.hora).getTime();
      case "total_desc":
        return b.total - a.total;
      case "total_asc":
        return a.total - b.total;
      default:
        return 0;
    }
  });

  // Estadísticas
  const totalVentas = ventasFiltradas.length;
  const totalIngresos = ventasFiltradas.reduce((sum, v) => sum + v.total, 0);
  const ventasHoy = ventasFiltradas.filter(v => {
    const hoy = new Date().toISOString().split('T')[0];
    return v.fecha === hoy;
  }).length;
  const ventasCompletadas = ventasFiltradas.filter(v => v.estado === "completado").length;

  // Formatear moneda
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(amount);
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Resetear filtros
  const resetFiltros = () => {
    setSearchTerm("");
    setFechaDesde("");
    setFechaHasta("");
    setDestinoFiltro("");
    setEstadoFiltro("todos");
    setMetodoPagoFiltro("todos");
    setSoloHoy(false);
  };

  // Exportar a CSV
  const exportarCSV = () => {
    const headers = ["Ticket", "Cliente", "DNI", "Ruta", "Fecha", "Hora", "Asientos", "Encomiendas", "Total", "Método Pago", "Estado", "Cajero"];
    const csvData = ventasFiltradas.map(v => [
      v.ticket,
      v.cliente,
      v.dni,
      v.ruta,
      v.fecha,
      v.hora,
      v.asientos.join(", "),
      v.encomiendas,
      v.total,
      v.metodoPago,
      v.estado,
      v.cajero
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ventas_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Ver detalles de venta
  const verDetallesVenta = (venta: any) => {
    setVentaSeleccionada(venta);
    setMostrarDetalles(true);
  };

  return (
    <div className="p-6 space-y-6" style={{ color: theme.palette.text.primary }}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Historial de Ventas</h1>
          <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
            Registro completo de todas las transacciones realizadas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportarCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary
            }}
          >
            <Download size={18} />
            Exportar
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary
            }}
          >
            <Printer size={18} />
            Imprimir
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm mb-1" style={{ color: theme.palette.text.secondary }}>
                Total Ventas
              </p>
              <p className="text-2xl font-bold">{totalVentas}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-500/10">
              <Ticket className="text-blue-500" size={24} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm mb-1" style={{ color: theme.palette.text.secondary }}>
                Ingresos Totales
              </p>
              <p className="text-2xl font-bold">{formatCurrency(totalIngresos)}</p>
            </div>
            <div className="p-3 rounded-full bg-green-500/10">
              <DollarSign className="text-green-500" size={24} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm mb-1" style={{ color: theme.palette.text.secondary }}>
                Ventas Hoy
              </p>
              <p className="text-2xl font-bold">{ventasHoy}</p>
            </div>
            <div className="p-3 rounded-full bg-orange-500/10">
              <Calendar className="text-orange-500" size={24} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl"
          style={{ backgroundColor: theme.palette.background.paper }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm mb-1" style={{ color: theme.palette.text.secondary }}>
                Completadas
              </p>
              <p className="text-2xl font-bold">{ventasCompletadas}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-500/10">
              <CheckCircle className="text-purple-500" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-xl p-6"
        style={{ backgroundColor: theme.palette.background.paper }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Filtros de Búsqueda</h2>
          <button
            onClick={resetFiltros}
            className="flex items-center gap-2 text-sm"
            style={{ color: theme.palette.primary.main }}
          >
            <RefreshCw size={16} />
            Limpiar Filtros
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Búsqueda general */}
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

          {/* Fechas */}
          <div>
            <label className="block text-sm font-medium mb-2">Fecha Desde</label>
            <input
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Fecha Hasta</label>
            <input
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`
              }}
            />
          </div>

          {/* Destino */}
          <div>
            <label className="block text-sm font-medium mb-2">Destino</label>
            <select
              value={destinoFiltro}
              onChange={(e) => setDestinoFiltro(e.target.value)}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`
              }}
            >
              <option value="">Todos los destinos</option>
              {destinosUnicos.map(destino => (
                <option key={destino} value={destino}>{destino}</option>
              ))}
            </select>
          </div>

          {/* Estado */}
          <div>
            <label className="block text-sm font-medium mb-2">Estado</label>
            <select
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value)}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`
              }}
            >
              <option value="todos">Todos los estados</option>
              <option value="completado">Completado</option>
              <option value="pendiente">Pendiente</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>

          {/* Método de pago */}
          <div>
            <label className="block text-sm font-medium mb-2">Método de Pago</label>
            <select
              value={metodoPagoFiltro}
              onChange={(e) => setMetodoPagoFiltro(e.target.value)}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`
              }}
            >
              <option value="todos">Todos los métodos</option>
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="yape">Yape</option>
            </select>
          </div>

          {/* Ordenar por */}
          <div>
            <label className="block text-sm font-medium mb-2">Ordenar por</label>
            <select
              value={ordenarPor}
              onChange={(e) => setOrdenarPor(e.target.value)}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`
              }}
            >
              <option value="fecha_desc">Fecha (más reciente)</option>
              <option value="fecha_asc">Fecha (más antigua)</option>
              <option value="total_desc">Total (mayor a menor)</option>
              <option value="total_asc">Total (menor a mayor)</option>
            </select>
          </div>

          {/* Solo hoy */}
          <div className="flex items-center pt-6">
            <input
              type="checkbox"
              id="soloHoy"
              checked={soloHoy}
              onChange={(e) => setSoloHoy(e.target.checked)}
              className="w-4 h-4 mr-2"
              style={{
                accentColor: theme.palette.primary.main
              }}
            />
            <label htmlFor="soloHoy" className="text-sm">
              Mostrar solo ventas de hoy
            </label>
          </div>
        </div>
      </div>

      {/* Tabla de ventas */}
      <div className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`
        }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{
                backgroundColor: theme.palette.action.hover,
                borderBottom: `1px solid ${theme.palette.divider}`
              }}>
                <th className="text-left p-4 font-medium">Ticket</th>
                <th className="text-left p-4 font-medium">Cliente</th>
                <th className="text-left p-4 font-medium">Ruta</th>
                <th className="text-left p-4 font-medium">Fecha/Hora</th>
                <th className="text-left p-4 font-medium">Asientos</th>
                <th className="text-left p-4 font-medium">Total</th>
                <th className="text-left p-4 font-medium">Estado</th>
                <th className="text-left p-4 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventasOrdenadas.map((venta) => (
                <tr key={venta.id}
                  className="hover:bg-opacity-50 transition-colors"
                  style={{
                    borderBottom: `1px solid ${theme.palette.divider}`
                  }}>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Ticket size={16} style={{ color: theme.palette.text.secondary }} />
                      <span className="font-mono font-medium">{venta.ticket}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium">{venta.cliente}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        DNI: {venta.dni}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} style={{ color: theme.palette.text.secondary }} />
                      <span>{venta.ruta}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>{formatDate(venta.fecha)}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        <Clock size={12} className="inline mr-1" />
                        {venta.hora}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Users size={14} style={{ color: theme.palette.text.secondary }} />
                      <span>{venta.asientos.join(", ")}</span>
                      {venta.encomiendas > 0 && (
                        <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-600">
                          <Package size={10} className="inline mr-1" />
                          {venta.encomiendas}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-bold" style={{ color: theme.palette.primary.main }}>
                        {formatCurrency(venta.total)}
                      </p>
                      <p className="text-xs capitalize" style={{ color: theme.palette.text.secondary }}>
                        <CreditCard size={10} className="inline mr-1" />
                        {venta.metodoPago}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${venta.estado === "completado"
                        ? "bg-green-500/20 text-green-600"
                        : venta.estado === "pendiente"
                          ? "bg-yellow-500/20 text-yellow-600"
                          : "bg-red-500/20 text-red-600"
                      }`}>
                      {venta.estado === "completado" ? (
                        <>
                          <CheckCircle size={12} />
                          Completado
                        </>
                      ) : venta.estado === "pendiente" ? (
                        <>
                          <Clock size={12} />
                          Pendiente
                        </>
                      ) : (
                        <>
                          <XCircle size={12} />
                          Cancelado
                        </>
                      )}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => verDetallesVenta(venta)}
                        className="p-2 rounded-lg hover:bg-opacity-20 transition-colors"
                        style={{
                          backgroundColor: theme.palette.info.main + '20',
                          color: theme.palette.info.main
                        }}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => {
                          // Lógica para reimprimir ticket
                          alert(`Reimprimiendo ticket: ${venta.ticket}`);
                        }}
                        className="p-2 rounded-lg hover:bg-opacity-20 transition-colors"
                        style={{
                          backgroundColor: theme.palette.warning.main + '20',
                          color: theme.palette.warning.main
                        }}
                      >
                        <Printer size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {ventasOrdenadas.length === 0 && (
            <div className="p-12 text-center">
              <FileText size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No se encontraron ventas</p>
              <p className="text-sm mt-2" style={{ color: theme.palette.text.secondary }}>
                Intenta cambiar los filtros de búsqueda
              </p>
            </div>
          )}
        </div>

        {/* Resumen de resultados */}
        <div className="p-4 border-t"
          style={{
            backgroundColor: theme.palette.action.hover,
            borderColor: theme.palette.divider
          }}>
          <div className="flex justify-between items-center">
            <div className="text-sm" style={{ color: theme.palette.text.secondary }}>
              Mostrando {ventasOrdenadas.length} de {ventas.length} ventas
            </div>
            <div className="text-sm font-medium">
              Total filtrado: <span style={{ color: theme.palette.primary.main }}>
                {formatCurrency(totalIngresos)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de detalles de venta */}
      {mostrarDetalles && ventaSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl rounded-xl"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary
            }}>
            {/* Header del modal */}
            <div className="flex justify-between items-center p-6 border-b"
              style={{ borderColor: theme.palette.divider }}>
              <div>
                <h2 className="text-xl font-bold">Detalles de Venta</h2>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  Ticket: {ventaSeleccionada.ticket}
                </p>
              </div>
              <button
                onClick={() => setMostrarDetalles(false)}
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
                  <div className="space-y-3">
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
                  <div className="space-y-3">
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
                  <p className="text-sm mt-3" style={{ color: theme.palette.text.secondary }}>
                    Total asientos: {ventaSeleccionada.asientos.length}
                  </p>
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
                  <div className="flex justify-between">
                    <span>Subtotal pasajes:</span>
                    <span>{formatCurrency(ventaSeleccionada.total * 0.8)}</span>
                  </div>
                  {ventaSeleccionada.encomiendas > 0 && (
                    <div className="flex justify-between">
                      <span>Subtotal encomiendas:</span>
                      <span>{formatCurrency(ventaSeleccionada.total * 0.2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-3 border-t"
                    style={{ borderColor: theme.palette.divider }}>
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
                onClick={() => setMostrarDetalles(false)}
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
                  setMostrarDetalles(false);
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
    </div>
  );
};

export default PassagesPage;