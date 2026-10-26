import { useTheme } from "@mui/material";
import { Users, Bus, Ticket, Calendar, TrendingUp, DollarSign, MapPin, Clock, UserCheck, AlertCircle } from "lucide-react";


const DashboardBPage = () => {
    const theme = useTheme();

    const statsCards = [
        {
            title: "Ventas Hoy",
            value: "1,247",
            change: "+12.5%",
            icon: DollarSign,
            color: "text-green-500",
            bgColor: "bg-green-500/10"
        },
        {
            title: "Pasajeros",
            value: "856",
            change: "+8.2%",
            icon: Users,
            color: "text-blue-500",
            bgColor: "bg-blue-500/10"
        },
        {
            title: "Viajes Activos",
            value: "42",
            change: "+3",
            icon: Bus,
            color: "text-purple-500",
            bgColor: "bg-purple-500/10"
        },
        {
            title: "Ocupación",
            value: "78%",
            change: "+5%",
            icon: TrendingUp,
            color: "text-orange-500",
            bgColor: "bg-orange-500/10"
        }
    ];

    const recentTransactions = [
        { id: 1, route: "Lima → Trujillo", passenger: "Carlos Ruiz", amount: "$45.00", time: "10:30 AM", status: "Completado" },
        { id: 2, route: "Arequipa → Cusco", passenger: "Ana Torres", amount: "$38.50", time: "11:15 AM", status: "Completado" },
        { id: 3, route: "Piura → Chiclayo", passenger: "Luis Mendoza", amount: "$32.00", time: "12:45 PM", status: "En proceso" },
        { id: 4, route: "Iquitos → Tarapoto", passenger: "Sofía Gómez", amount: "$67.00", time: "1:20 PM", status: "Completado" },
        { id: 5, route: "Tacna → Moquegua", passenger: "Pedro Vargas", amount: "$28.50", time: "2:05 PM", status: "Pendiente" }
    ];

    const popularRoutes = [
        { name: "Lima → Trujillo", passengers: 245, revenue: "$11,025" },
        { name: "Arequipa → Cusco", passengers: 189, revenue: "$7,276" },
        { name: "Piura → Chiclayo", passengers: 167, revenue: "$5,344" },
        { name: "Ica → Nazca", passengers: 134, revenue: "$4,156" }
    ];

    return (
        <div className="p-6 space-y-6" style={{ color: theme.palette.text.primary }}>
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold" style={{ color: theme.palette.text.primary }}>
                        Panel Principal
                    </h1>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Resumen de operaciones y métricas
                    </p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2 px-4 py-2 rounded-lg"
                        style={{ backgroundColor: theme.palette.background.paper }}>
                        <Calendar size={18} />
                        <span className="text-sm">Hoy, 15 Nov 2024</span>
                    </div>
                    <button className="px-4 py-2 rounded-lg text-sm font-medium"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: "white"
                        }}>
                        <Ticket className="inline mr-2" size={16} />
                        Nuevo Viaje
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((stat, index) => (
                    <div key={index}
                        className="p-5 rounded-xl"
                        style={{ backgroundColor: theme.palette.background.paper }}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm mb-1" style={{ color: theme.palette.text.secondary }}>
                                    {stat.title}
                                </p>
                                <p className="text-2xl font-bold">{stat.value}</p>
                                <span className={`text-xs font-medium ${stat.color}`}>
                                    {stat.change}
                                </span>
                            </div>
                            <div className={`p-3 rounded-full ${stat.bgColor}`}>
                                <stat.icon className={stat.color} size={24} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts and Tables Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Transacciones Recientes */}
                <div className="rounded-xl p-5"
                    style={{ backgroundColor: theme.palette.background.paper }}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold">Transacciones Recientes</h2>
                        <button className="text-sm" style={{ color: theme.palette.primary.main }}>
                            Ver todas →
                        </button>
                    </div>
                    <div className="space-y-3">
                        {recentTransactions.map((transaction) => (
                            <div key={transaction.id}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-opacity-10"
                                style={{ backgroundColor: theme.palette.action.hover }}>
                                <div>
                                    <div className="flex items-center space-x-2">
                                        <MapPin size={14} style={{ color: theme.palette.text.secondary }} />
                                        <span className="font-medium">{transaction.route}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 mt-1">
                                        <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                            <UserCheck size={12} className="inline mr-1" />
                                            {transaction.passenger}
                                        </span>
                                        <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                            <Clock size={12} className="inline mr-1" />
                                            {transaction.time}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold">{transaction.amount}</p>
                                    <span className={`text-xs px-2 py-1 rounded-full ${transaction.status === "Completado"
                                            ? "bg-green-500/20 text-green-600"
                                            : transaction.status === "En proceso"
                                                ? "bg-blue-500/20 text-blue-600"
                                                : "bg-yellow-500/20 text-yellow-600"
                                        }`}>
                                        {transaction.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Rutas Populares */}
                <div className="rounded-xl p-5"
                    style={{ backgroundColor: theme.palette.background.paper }}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold">Rutas Más Populares</h2>
                        <Bus size={20} style={{ color: theme.palette.text.secondary }} />
                    </div>
                    <div className="space-y-4">
                        {popularRoutes.map((route, index) => (
                            <div key={index} className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="font-medium">{route.name}</span>
                                    <span className="font-bold" style={{ color: theme.palette.primary.main }}>
                                        {route.revenue}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="flex-1 h-2 rounded-full overflow-hidden"
                                        style={{ backgroundColor: theme.palette.action.hover }}>
                                        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                                            style={{ width: `${(index + 1) * 20}%` }}></div>
                                    </div>
                                    <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                        {route.passengers} pasajeros
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Alerts and Notifications */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 rounded-xl p-5"
                    style={{ backgroundColor: theme.palette.background.paper }}>
                    <div className="flex items-center space-x-2 mb-4">
                        <AlertCircle size={20} style={{ color: theme.palette.warning.main }} />
                        <h2 className="text-lg font-semibold">Avisos Importantes</h2>
                    </div>
                    <div className="space-y-3">
                        <div className="p-3 rounded-lg border-l-4"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                borderLeftColor: theme.palette.info.main
                            }}>
                            <p className="font-medium">Mantenimiento programado</p>
                            <p className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                                Sistema offline el domingo 20 de Nov, 2:00 AM - 4:00 AM
                            </p>
                        </div>
                        <div className="p-3 rounded-lg border-l-4"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                borderLeftColor: theme.palette.success.main
                            }}>
                            <p className="font-medium">Nueva funcionalidad disponible</p>
                            <p className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                                Ahora puedes generar reportes de ventas en tiempo real
                            </p>
                        </div>
                    </div>
                </div>

                {/* Horarios Pico */}
                <div className="rounded-xl p-5"
                    style={{ backgroundColor: theme.palette.background.paper }}>
                    <h2 className="text-lg font-semibold mb-4">Horarios de Mayor Demanda</h2>
                    <div className="space-y-3">
                        {[
                            { time: "6:00 - 8:00 AM", demand: "Alta" },
                            { time: "12:00 - 2:00 PM", demand: "Media" },
                            { time: "6:00 - 8:00 PM", demand: "Alta" },
                            { time: "10:00 - 12:00 PM", demand: "Baja" }
                        ].map((item, index) => (
                            <div key={index} className="flex justify-between items-center p-3 rounded-lg"
                                style={{ backgroundColor: theme.palette.action.hover }}>
                                <span>{item.time}</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${item.demand === "Alta"
                                        ? "bg-red-500/20 text-red-600"
                                        : item.demand === "Media"
                                            ? "bg-yellow-500/20 text-yellow-600"
                                            : "bg-green-500/20 text-green-600"
                                    }`}>
                                    {item.demand}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardBPage;