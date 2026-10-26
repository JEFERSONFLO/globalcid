import { CircularProgress, useTheme } from "@mui/material"
import {
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from "@mui/material"
import {
    CheckCircle,
    Pending,
    Error as ErrorIcon,
    Search,
    FilterList,
    AccountBalanceWallet,

} from "@mui/icons-material"
import { useState, useMemo } from "react"
import { useMyPayment } from "../hook/useMyPayment"
import type { MercadoPagoPaymentDTO } from "../services/payment.service"


const ReceivedPaymentsPage = () => {
    const theme = useTheme()
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    // Usar el hook para obtener los pagos
    const { data: payments = [], isLoading, error } = useMyPayment()

    // Filtrar pagos
    const filteredPayments = useMemo(() => {
        return payments.filter((payment: MercadoPagoPaymentDTO) => {
            const matchesSearch =
                payment.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                payment.external_reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (payment.payer_email && payment.payer_email.toLowerCase().includes(searchTerm.toLowerCase()))

            const matchesStatus = statusFilter === "all" || payment.status === statusFilter

            return matchesSearch && matchesStatus
        })
    }, [payments, searchTerm, statusFilter])

    const getStatusIcon = (status: string) => {
        const iconStyle = { width: 20, height: 20 }
        switch (status) {
            case 'approved':
                return <CheckCircle style={{ ...iconStyle, color: theme.palette.success.main }} />
            case 'pending':
                return <Pending style={{ ...iconStyle, color: theme.palette.warning.main }} />
            default:
                return <ErrorIcon style={{ ...iconStyle, color: theme.palette.error.main }} />
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'success'
            case 'pending':
                return 'warning'
            default:
                return 'error'
        }
    }

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: currency
        }).format(amount)
    }

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'Pendiente'
        return new Date(dateString).toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Calcular totales
    const totalReceived = payments
        .filter((p: MercadoPagoPaymentDTO) => p.status === 'approved')
        .reduce((sum: number, p: MercadoPagoPaymentDTO) => sum + p.net_received_amount, 0)

    const pendingAmount = payments
        .filter((p: MercadoPagoPaymentDTO) => p.status === 'pending')
        .reduce((sum: number, p: MercadoPagoPaymentDTO) => sum + p.transaction_amount, 0)

    const totalFees = payments
        .filter((p: MercadoPagoPaymentDTO) => p.status === 'approved')
        .reduce((sum: number, p: MercadoPagoPaymentDTO) => sum + (p.fee_amount || 0), 0)

    // Estados de carga y error
    if (isLoading) {
        return (
            <div className="p-6 min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.palette.background.default }}>
                <div className="text-center">
                    <CircularProgress style={{ color: theme.palette.primary.main }} />
                    <p className="mt-4" style={{ color: theme.palette.text.primary }}>Cargando pagos...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-6 min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.palette.background.default }}>
                <div className="text-center">
                    <ErrorIcon style={{ width: 48, height: 48, color: theme.palette.error.main }} />
                    <h2 className="text-xl font-bold mt-4" style={{ color: theme.palette.text.primary }}>Error al cargar los pagos</h2>
                    <p className="mt-2" style={{ color: theme.palette.text.secondary }}>
                        No se pudieron cargar los pagos. Por favor, intenta nuevamente.
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-6 min-h-screen" style={{ backgroundColor: theme.palette.background.default }}>
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <AccountBalanceWallet
                        style={{ width: 32, height: 32, color: theme.palette.primary.main }}
                    />
                    <h1
                        className="text-3xl font-bold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Pagos Recibidos
                    </h1>
                </div>
                <p style={{ color: theme.palette.text.secondary }}>
                    Gestión y visualización de todos los pagos recibidos en tu cuenta de MercadoPago
                </p>
            </div>

            {/* Resumen de pagos - Diseño moderno */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {/* Total Recibido */}
                <div
                    className="p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-l-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderLeftColor: theme.palette.success.main
                    }}
                >
                    <p
                        className="font-medium mb-2 uppercase tracking-wide text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Total Recibido
                    </p>
                    <p
                        className="text-2xl font-bold mb-1"
                        style={{ color: theme.palette.success.main }}
                    >
                        {formatCurrency(totalReceived, 'PEN')}
                    </p>
                    <p
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {payments.filter((p: MercadoPagoPaymentDTO) => p.status === 'approved').length} pagos acreditados
                    </p>
                </div>

                {/* Pendiente */}
                <div
                    className="p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-l-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderLeftColor: theme.palette.warning.main
                    }}
                >
                    <p
                        className="font-medium mb-2 uppercase tracking-wide text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Pendiente
                    </p>
                    <p
                        className="text-2xl font-bold mb-1"
                        style={{ color: theme.palette.warning.main }}
                    >
                        {formatCurrency(pendingAmount, 'PEN')}
                    </p>
                    <p
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {payments.filter((p: MercadoPagoPaymentDTO) => p.status === 'pending').length} pagos en proceso
                    </p>
                </div>

                {/* Total de Pagos */}
                <div
                    className="p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-l-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderLeftColor: theme.palette.primary.main
                    }}
                >
                    <p
                        className="font-medium mb-2 uppercase tracking-wide text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Total de Pagos
                    </p>
                    <p
                        className="text-2xl font-bold mb-1"
                        style={{ color: theme.palette.primary.main }}
                    >
                        {payments.length}
                    </p>
                    <p
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Transacciones totales
                    </p>
                </div>

                {/* Comisiones */}
                <div
                    className="p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-l-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderLeftColor: theme.palette.info.main
                    }}
                >
                    <p
                        className="font-medium mb-2 uppercase tracking-wide text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Comisiones
                    </p>
                    <p
                        className="text-2xl font-bold mb-1"
                        style={{ color: theme.palette.info.main }}
                    >
                        {formatCurrency(totalFees, 'PEN')}
                    </p>
                    <p
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Total en comisiones
                    </p>
                </div>
            </div>

            {/* Filtros y Búsqueda */}
            <div
                className="mb-6 rounded-2xl p-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FilterList style={{ color: theme.palette.text.secondary }} />
                        <h2
                            className="text-lg font-semibold"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Filtros
                        </h2>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                        {/* Select de estado */}
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="min-w-[150px] px-3 py-2 rounded-lg border"
                            style={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider,
                                color: theme.palette.text.primary
                            }}
                        >
                            <option value="all">Todos los estados</option>
                            <option value="approved">Aprobados</option>
                            <option value="pending">Pendientes</option>
                        </select>

                        {/* Input de búsqueda */}
                        <div className="relative min-w-[250px]">
                            <Search
                                className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                style={{ color: theme.palette.text.secondary, width: 20, height: 20 }}
                            />
                            <input
                                type="text"
                                placeholder="Buscar en pagos..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border"
                                style={{
                                    backgroundColor: theme.palette.background.paper,
                                    borderColor: theme.palette.divider,
                                    color: theme.palette.text.primary
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Lista de pagos */}
            <div
                className="rounded-2xl overflow-hidden"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div
                    className="p-6 border-b"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <h2
                        className="text-lg font-semibold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Historial de Pagos
                        <span
                            className="ml-2 text-sm font-normal"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            ({filteredPayments.length} resultados)
                        </span>
                    </h2>
                </div>

                <TableContainer component={Paper} style={{ backgroundColor: 'transparent', boxShadow: 'none' }}>
                    <Table>
                        <TableHead>
                            <TableRow style={{ backgroundColor: theme.palette.action.hover }}>
                                <TableCell className="font-semibold py-4" style={{ color: theme.palette.text.primary }}>
                                    Estado
                                </TableCell>
                                <TableCell className="font-semibold py-4" style={{ color: theme.palette.text.primary }}>
                                    Descripción
                                </TableCell>
                                <TableCell className="font-semibold py-4" style={{ color: theme.palette.text.primary }}>
                                    Cliente
                                </TableCell>
                                <TableCell className="font-semibold py-4 text-right" style={{ color: theme.palette.text.primary }}>
                                    Monto
                                </TableCell>
                                <TableCell className="font-semibold py-4 text-right" style={{ color: theme.palette.text.primary }}>
                                    Neto Recibido
                                </TableCell>
                                <TableCell className="font-semibold py-4" style={{ color: theme.palette.text.primary }}>
                                    Fecha
                                </TableCell>
                                <TableCell className="font-semibold py-4" style={{ color: theme.palette.text.primary }}>
                                    Referencia
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredPayments.map((payment: MercadoPagoPaymentDTO) => (
                                <TableRow
                                    key={payment.id}
                                    className="hover:transition-colors duration-200"
                                >
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(payment.status)}
                                            <Chip
                                                label={payment.status === 'approved' ? 'Aprobado' :
                                                    payment.status === 'pending' ? 'Pendiente' : payment.status}
                                                color={getStatusColor(payment.status) as any}
                                                variant="filled"
                                                size="small"
                                                className="rounded-lg font-medium"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div>
                                            <p className="font-medium" style={{ color: theme.palette.text.primary }}>
                                                {payment.description}
                                            </p>
                                            <p
                                                className="text-xs mt-1"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                {payment.payment_method_id}
                                            </p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        {payment.payer_email ? (
                                            <div>
                                                <p style={{ color: theme.palette.text.primary }}>
                                                    {payment.payer_email}
                                                </p>
                                                {payment.payer_name && (
                                                    <p
                                                        className="text-xs mt-1"
                                                        style={{ color: theme.palette.text.secondary }}
                                                    >
                                                        {payment.payer_name}
                                                    </p>
                                                )}
                                                <p
                                                    className="text-xs mt-1"
                                                    style={{ color: theme.palette.text.secondary }}
                                                >
                                                    ID: {payment.payer_id}
                                                </p>
                                            </div>
                                        ) : (
                                            <p style={{ color: theme.palette.text.secondary }}>
                                                No disponible
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-4 text-right">
                                        <p
                                            className="font-bold"
                                            style={{ color: theme.palette.text.primary }}
                                        >
                                            {formatCurrency(payment.transaction_amount, payment.currency_id)}
                                        </p>
                                    </TableCell>
                                    <TableCell className="py-4 text-right">
                                        <p
                                            className="font-bold"
                                            style={{
                                                color: payment.net_received_amount > 0 ?
                                                    theme.palette.success.main :
                                                    theme.palette.text.secondary
                                            }}
                                        >
                                            {formatCurrency(payment.net_received_amount, payment.currency_id)}
                                        </p>
                                        {(payment.fee_amount && payment.fee_amount > 0) && (
                                            <p
                                                className="text-xs mt-1"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                Comisión: {formatCurrency(payment.fee_amount, payment.currency_id)}
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-4" style={{ color: theme.palette.text.secondary }}>
                                        {formatDate(payment.date_approved)}
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <code
                                            className="font-mono bg-opacity-20 px-2 py-1 rounded-lg inline-block text-sm"
                                            style={{
                                                backgroundColor: theme.palette.action.selected,
                                                color: theme.palette.text.secondary
                                            }}
                                        >
                                            {payment.external_reference}
                                        </code>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {filteredPayments.length === 0 && payments.length > 0 && (
                    <div className="text-center py-12" style={{ color: theme.palette.text.secondary }}>
                        <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-semibold mb-2">No se encontraron pagos</h3>
                        <p>
                            {searchTerm || statusFilter !== 'all'
                                ? 'Intenta ajustar los filtros o términos de búsqueda'
                                : 'No hay pagos que coincidan con los criterios'
                            }
                        </p>
                    </div>
                )}

                {payments.length === 0 && (
                    <div className="text-center py-12" style={{ color: theme.palette.text.secondary }}>
                        <AccountBalanceWallet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-semibold mb-2">No hay pagos recibidos</h3>
                        <p>Aún no has recibido ningún pago en tu cuenta de MercadoPago.</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ReceivedPaymentsPage