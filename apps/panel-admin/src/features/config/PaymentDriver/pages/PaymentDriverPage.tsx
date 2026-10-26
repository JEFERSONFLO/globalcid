import {
    AccountCircle,
    CheckCircle,
    Email,
    ExitToApp,
    OpenInNew,
    Payment,
    Pending,
    Receipt
} from "@mui/icons-material";
import {
    Avatar,
    Button,
    Card,
    CardContent,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
    useTheme
} from "@mui/material";


// Datos de ejemplo (los que proporcionaste)
const paymentData = [
    {
        "id": "d8d98cf5-ad00-45c7-bcb0-a397c4031603",
        "tripId": "fe720a1e-3dc2-4440-9064-7e9a127c2e9b",
        "driverId": "2b284c14-d2aa-4d69-aa25-1dd53a9164fd",
        "amount": "810",
        "status": "PENDING",
        "createdAt": "2025-11-23T02:39:53.273Z",
        "paidAt": null,
        "trip": {
            "id": "fe720a1e-3dc2-4440-9064-7e9a127c2e9b",
            "tripNumber": "00028"
        },
        "driver": {
            "id": "2b284c14-d2aa-4d69-aa25-1dd53a9164fd",
            "alias": "testee",
            "avatar": "https://globalcid.nextboostperu.com/uploads/Files/4553c348-0ec1-453a-b7f7-80ff0dfeaeeb/Driver/Avatar/avatar-1763697167912.jpeg",
            "user": {
                "first_name": "Juan",
                "last_name": "Pérez",
                "account": {
                    "email": "juan.perez@example.com"
                }
            },
            "mpAccount": {
                "id": "246282db-b23d-4561-9f95-30f4ae1798fc",
                "collectorId": "2649249857"
            }
        }
    },
    {
        "id": "7c1be78d-40a4-4005-a0c9-6607cb3336dd",
        "tripId": "b3d82a1d-8065-487a-a2e3-67f341c8f8f9",
        "driverId": "2b284c14-d2aa-4d69-aa25-1dd53a9164fd",
        "amount": "0",
        "status": "PENDING",
        "createdAt": "2025-11-23T02:32:44.725Z",
        "paidAt": null,
        "trip": {
            "id": "b3d82a1d-8065-487a-a2e3-67f341c8f8f9",
            "tripNumber": "00027"
        },
        "driver": {
            "id": "2b284c14-d2aa-4d69-aa25-1dd53a9164fd",
            "alias": "testee",
            "avatar": "https://globalcid.nextboostperu.com/uploads/Files/4553c348-0ec1-453a-b7f7-80ff0dfeaeeb/Driver/Avatar/avatar-1763697167912.jpeg",
            "user": {
                "first_name": "Juan",
                "last_name": "Pérez",
                "account": {
                    "email": "juan.perez@example.com"
                }
            },
            "mpAccount": {
                "id": "246282db-b23d-4561-9f95-30f4ae1798fc",
                "collectorId": "2649249857"
            }
        }
    }
];

function PaymentDriverPage() {
    const theme = useTheme();

    const handleRedirectToMercadoPago = (payment: any) => {
        // Construir URL de MercadoPago para realizar el pago al conductor
        const mercadoPagoUrl = `https://www.mercadopago.com.ar/dispatcher?collector_id=${payment.driver.mpAccount.collectorId}&amount=${payment.amount}&reason=Pago+viaje+${payment.trip.tripNumber}`;

        // Abrir en nueva pestaña
        window.open(mercadoPagoUrl, '_blank', 'noopener,noreferrer');

        // Opcional: Registrar la acción en tu sistema
        console.log('Redirigiendo a MercadoPago para pago:', {
            paymentId: payment.id,
            driverId: payment.driverId,
            collectorId: payment.driver.mpAccount.collectorId,
            amount: payment.amount,
            tripNumber: payment.trip.tripNumber
        });
    };

    const handleRedirectToMercadoPagoDashboard = () => {
        // URL del dashboard de MercadoPago para gestión masiva
        const mercadoPagoDashboardUrl = 'https://www.mercadopago.com.ar/activities';
        window.open(mercadoPagoDashboardUrl, '_blank', 'noopener,noreferrer');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusChip = (status: string) => {
        switch (status) {
            case 'PENDING':
                return (
                    <Chip
                        icon={<Pending />}
                        label="Pendiente"
                        color="warning"
                        variant="outlined"
                        size="small"
                    />
                );
            case 'PAID':
                return (
                    <Chip
                        icon={<CheckCircle />}
                        label="Pagado"
                        color="success"
                        variant="filled"
                        size="small"
                    />
                );
            default:
                return <Chip label={status} size="small" />;
        }
    };

    // Agrupar pagos por conductor para mostrar resumen
    const paymentsByDriver = paymentData.reduce((acc, payment) => {
        const driverId = payment.driverId;
        if (!acc[driverId]) {
            acc[driverId] = {
                driver: payment.driver,
                payments: [],
                totalAmount: 0
            };
        }
        acc[driverId].payments.push(payment);
        acc[driverId].totalAmount += parseFloat(payment.amount);
        return acc;
    }, {} as any);

    return (
        <div className="min-h-screen p-6" style={{ backgroundColor: theme.palette.background.default }}>
            {/* Header */}
            <div className="mb-8">
                <Typography
                    variant="h4"
                    component="h1"
                    className="font-bold mb-2"
                    style={{ color: theme.palette.text.primary }}
                >
                    Pagos a Conductores
                </Typography>
                <Typography
                    variant="body1"
                    style={{ color: theme.palette.text.secondary }}
                >
                    Gestiona los pagos diarios redirigiendo a MercadoPago
                </Typography>
            </div>

            {/* Resumen de pagos */}
            <Card
                className="mb-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <Typography
                                variant="h6"
                                className="font-semibold"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Total Pendiente
                            </Typography>
                            <Typography
                                variant="h4"
                                className="font-bold mt-2"
                                style={{ color: theme.palette.warning.main }}
                            >
                                ${paymentData.reduce((sum, item) => sum + parseFloat(item.amount), 0)}
                            </Typography>
                        </div>
                        <div className="text-center">
                            <Typography
                                variant="h6"
                                className="font-semibold"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Conductores
                            </Typography>
                            <Typography
                                variant="h4"
                                className="font-bold mt-2"
                                style={{ color: theme.palette.primary.main }}
                            >
                                {new Set(paymentData.map(item => item.driverId)).size}
                            </Typography>
                        </div>
                        <div className="text-center">
                            <Typography
                                variant="h6"
                                className="font-semibold"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Viajes
                            </Typography>
                            <Typography
                                variant="h4"
                                className="font-bold mt-2"
                                style={{ color: theme.palette.info.main }}
                            >
                                {paymentData.length}
                            </Typography>
                        </div>
                        <div className="text-center">
                            <Button
                                variant="contained"
                                startIcon={<ExitToApp />}
                                endIcon={<OpenInNew />}
                                onClick={handleRedirectToMercadoPagoDashboard}
                                style={{
                                    backgroundColor: theme.palette.success.main,
                                    color: 'white',
                                    marginTop: '8px'
                                }}
                                size="large"
                            >
                                Ir a MercadoPago
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Resumen por conductor */}
            <Card className="mb-6" style={{ backgroundColor: theme.palette.background.paper }}>
                <CardContent className="p-6">
                    <Typography
                        variant="h6"
                        className="font-semibold mb-4"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Resumen por Conductor
                    </Typography>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.values(paymentsByDriver).map((driverData: any, index) => (
                            <Card key={index} variant="outlined" style={{ borderColor: theme.palette.divider }}>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <Avatar
                                                src={driverData.driver.avatar}
                                                alt={driverData.driver.alias}
                                                style={{ borderColor: theme.palette.primary.main }}
                                            >
                                                <AccountCircle />
                                            </Avatar>
                                            <div>
                                                <Typography
                                                    variant="body1"
                                                    className="font-semibold"
                                                    style={{ color: theme.palette.text.primary }}
                                                >
                                                    {driverData.driver.user.first_name}
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    style={{ color: theme.palette.text.secondary }}
                                                >
                                                    @{driverData.driver.alias}
                                                </Typography>
                                            </div>
                                        </div>
                                        <Chip
                                            label={`${driverData.payments.length} viajes`}
                                            size="small"
                                            color="info"
                                            variant="outlined"
                                        />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <Typography
                                            variant="h6"
                                            className="font-bold"
                                            style={{ color: theme.palette.success.main }}
                                        >
                                            ${driverData.totalAmount}
                                        </Typography>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<Payment />}
                                            endIcon={<OpenInNew />}
                                            onClick={() => handleRedirectToMercadoPago(driverData.payments[0])}
                                            disabled={driverData.totalAmount === 0}
                                        >
                                            Pagar Todo
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Tabla de pagos detallada */}
            <Card style={{ backgroundColor: theme.palette.background.paper }}>
                <CardContent className="p-0">
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow style={{ backgroundColor: theme.palette.background.default }}>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        Conductor
                                    </TableCell>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        Viaje
                                    </TableCell>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        Monto
                                    </TableCell>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        Estado
                                    </TableCell>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        Fecha
                                    </TableCell>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        ID MercadoPago
                                    </TableCell>
                                    <TableCell style={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
                                        Acciones
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paymentData.map((payment) => (
                                    <TableRow
                                        key={payment.id}
                                        className="hover:bg-opacity-50 transition-colors"
                                        style={{
                                            borderColor: theme.palette.divider,
                                        }}
                                    >
                                        {/* Información del Conductor */}
                                        <TableCell>
                                            <div className="flex items-center space-x-3">
                                                <Avatar
                                                    src={payment.driver.avatar}
                                                    alt={payment.driver.alias}
                                                    className="border-2"
                                                    style={{ borderColor: theme.palette.primary.main }}
                                                >
                                                    <AccountCircle />
                                                </Avatar>
                                                <div>
                                                    <Typography
                                                        variant="body1"
                                                        className="font-semibold"
                                                        style={{ color: theme.palette.text.primary }}
                                                    >
                                                        {payment.driver.user.first_name} {payment.driver.user.last_name}
                                                    </Typography>
                                                    <div className="flex items-center space-x-1 mt-1">
                                                        <Email fontSize="small" style={{ color: theme.palette.text.secondary }} />
                                                        <Typography
                                                            variant="caption"
                                                            style={{ color: theme.palette.text.secondary }}
                                                        >
                                                            {payment.driver.user.account.email}
                                                        </Typography>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>

                                        {/* Información del Viaje */}
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Receipt style={{ color: theme.palette.primary.main }} />
                                                <Typography
                                                    variant="body2"
                                                    style={{ color: theme.palette.text.primary }}
                                                >
                                                    #{payment.trip.tripNumber}
                                                </Typography>
                                            </div>
                                        </TableCell>

                                        {/* Monto */}
                                        <TableCell>
                                            <Typography
                                                variant="h6"
                                                className="font-bold"
                                                style={{
                                                    color: parseFloat(payment.amount) > 0
                                                        ? theme.palette.success.main
                                                        : theme.palette.text.disabled
                                                }}
                                            >
                                                ${payment.amount}
                                            </Typography>
                                        </TableCell>

                                        {/* Estado */}
                                        <TableCell>
                                            {getStatusChip(payment.status)}
                                        </TableCell>

                                        {/* Fecha */}
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                {formatDate(payment.createdAt)}
                                            </Typography>
                                        </TableCell>

                                        {/* ID MercadoPago */}
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                style={{ color: theme.palette.text.secondary }}
                                                className="font-mono"
                                            >
                                                {payment.driver.mpAccount.collectorId}
                                            </Typography>
                                        </TableCell>

                                        {/* Acciones */}
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                <Tooltip title="Pagar en MercadoPago">
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        startIcon={<Payment />}
                                                        endIcon={<OpenInNew />}
                                                        onClick={() => handleRedirectToMercadoPago(payment)}
                                                        disabled={parseFloat(payment.amount) === 0}
                                                        style={{
                                                            backgroundColor: parseFloat(payment.amount) === 0
                                                                ? theme.palette.action.disabled
                                                                : theme.palette.primary.main,
                                                            color: 'white'
                                                        }}
                                                    >
                                                        Pagar en MP
                                                    </Button>
                                                </Tooltip>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Mensaje si no hay datos */}
                    {paymentData.length === 0 && (
                        <div className="text-center py-8">
                            <Payment style={{ fontSize: 64, color: theme.palette.text.disabled }} />
                            <Typography
                                variant="h6"
                                className="mt-4"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                No hay pagos pendientes
                            </Typography>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Información de MercadoPago */}
            <Card className="mt-6" style={{ backgroundColor: theme.palette.background.paper }}>
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <Typography
                                variant="h6"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Integración con MercadoPago
                            </Typography>
                            <Typography
                                variant="body2"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Los pagos se realizan directamente en la plataforma de MercadoPago
                            </Typography>
                            <Typography
                                variant="caption"
                                style={{ color: theme.palette.text.disabled }}
                                className="block mt-1"
                            >
                                Serás redirigido a MercadoPago para completar cada transacción
                            </Typography>
                        </div>
                        <Button
                            variant="outlined"
                            startIcon={<ExitToApp />}
                            endIcon={<OpenInNew />}
                            onClick={handleRedirectToMercadoPagoDashboard}
                            style={{
                                borderColor: theme.palette.success.main,
                                color: theme.palette.success.main
                            }}
                        >
                            Dashboard MP
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default PaymentDriverPage;