import { Car, CheckCircle2, UserCircle, Users } from "lucide-react";
import { useChartUsersCount } from "../hook/useDashboard";
import { StatsCard } from "./StatsCard";

export default function StatsCardsGrid() {
    const { data } = useChartUsersCount();

    const stats = [
        {
            id: 1,
            title: "Usuarios Registrados",
            value: data ? data.users.total.toString() : "12,450",
            change: data?.users.changes.today || "+142",
            icon: Users,
            color: "#3b82f6",
            bg: "#dbeafe",
            details: [
                {
                    label: "Nuevos Hoy",
                    value: data ? data.users.today.toString() : "142",
                    change: data?.users.changes.today || "+142",
                    color: "#3b82f6",
                },
                {
                    label: "Activos",
                    value: data ? data.users.active.toString() : "8,920",
                    change: data?.users.changes.active || "+245",
                    color: "#10b981",
                },
                {
                    label: "Inactivos",
                    value: data ? data.users.inactive.toString() : "3,530",
                    change: data?.users.changes.inactive || "+42",
                    color: "#facc15",
                },
            ],
        },
        {
            id: 2,
            title: "Pasajeros Registrados",
            value: data ? data.passengers.total.toString() : "9,320",
            change: data?.passengers.changes.today || "+85",
            icon: UserCircle,
            color: "#16a34a",
            bg: "#d1fae5",
            details: [
                {
                    label: "Viajes Hoy",
                    value: data ? data.passengers.tripsToday.toString() : "856",
                    change: data?.passengers.changes.tripsToday || "+68",
                    color: "#16a34a",
                },
                {
                    label: "Nuevos Hoy",
                    value: data?.passengers.changes.today ? data.passengers.changes.today : "125",
                    change: data?.passengers.changes.today || "+25",
                    color: "#10b981",
                },
                {
                    label: "Activos Hoy",
                    value: data?.passengers.changes.active ? data.passengers.changes.active : "3,450",
                    change: data?.passengers.changes.active || "+120",
                    color: "#facc15",
                },
            ],
        },
        {
            id: 3,
            title: "Conductores",
            value: data ? data.drivers.total.toString() : "3,130",
            change: data?.drivers.changes.today || "+24",
            icon: Car,
            color: "#8b5cf6",
            bg: "#ede9fe",
            details: [
                {
                    label: "Activos",
                    value: data ? data.drivers.active.toString() : "2,740",
                    change: data?.drivers.changes.active || "+45",
                    color: "#10b981",
                },
                {
                    label: "Suspendidos",
                    value: data ? data.drivers.suspended.toString() : "210",
                    change: data?.drivers.changes.suspended || "-3",
                    color: "#ef4444",
                },
                {
                    label: "Inactivos",
                    value: data ? data.drivers.inactive.toString() : "180",
                    change: data?.drivers.changes.inactive || "-8",
                    color: "#facc15",
                },
            ],
        },
        {
            id: 4,
            title: "Viajes Completados",
            value: data ? data.trips.total.toString() : "24,890",
            change: data?.trips.changes.today || "+156",
            icon: CheckCircle2,
            color: "#ec4899",
            bg: "#fce7f3",
            details: [
                {
                    label: "Hoy",
                    value: data ? data.trips.today.toString() : "923",
                    change: data?.trips.changes.today || "+85",
                    color: "#ec4899",
                },
                {
                    label: "Semana",
                    value: data ? data.trips.week.toString() : "6,542",
                    change: data?.trips.changes.week || "+420",
                    color: "#8b5cf6",
                },
                {
                    label: "Mes",
                    value: data ? data.trips.month.toString() : "24,890",
                    change: data?.trips.changes.month || "+1,240",
                    color: "#3b82f6",
                },
            ],
        },
    ];

    return (
        <>
            {stats.map((stat) => (
                <StatsCard key={stat.id} stat={stat} />
            ))}
        </>
    );
}