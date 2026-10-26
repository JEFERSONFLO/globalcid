import { useTheme } from "@mui/material";
import {
    Building,
    CheckCircle,
    CreditCard,
    Filter,
    Save,
    Search,
    Trash2,
    User,
    UserPlus,
    Users,
} from "lucide-react";
import { useState } from "react";
import { useCashiers } from "../hooks/useCashiers";
import CreateAssignmentModal from "../modals/assignament";
import EditAssignmentModal from "../modals/editAssignament";

const UserAssignmentsPage = () => {
    const theme = useTheme();

    // Estados para filtros y búsqueda
    const [searchTerm, setSearchTerm] = useState("");
    const [filterAssignmentType, setFilterAssignmentType] = useState("all");
    const [filterRole, setFilterRole] = useState("all");

    // Estados para el modal
    const [showAssignmentModal, setShowAssignmentModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false)
    const [selectById, setSelectById] = useState<string>()

    // Estado para feedback
    const [showSuccess, setShowSuccess] = useState(false);

    // React Query Hooks
    const { data: assignments = [], isLoading: isLoadingAssignments } = useCashiers();

    // Formatear fecha
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Filtrar asignaciones
    const filteredAssignments = assignments.filter((assignment) => {
        const matchesSearch =
            searchTerm === "" ||
            assignment.companyUser.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.companyUser.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.companyUser.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.terminal?.name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            assignment.cashRegister?.name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());

        const matchesAssignmentType =
            filterAssignmentType === "all" ||
            (filterAssignmentType === "terminal_only" &&
                assignment.terminal?.id &&
                !assignment.cashRegister?.id) ||
            (filterAssignmentType === "caja_only" &&
                assignment.cashRegister?.id &&
                !assignment.terminal?.id) ||
            (filterAssignmentType === "both" &&
                assignment.terminal?.id &&
                assignment.cashRegister?.id);

        const matchesRole =
            filterRole === "all" || assignment.companyUser.role.name === filterRole;

        return matchesSearch && matchesAssignmentType && matchesRole;
    });

    // Abrir modal para asignar nuevo admin
    const handleOpenNewAssignmentModal = () => {
        setShowAssignmentModal(true);
    };

    // Abrir modal para editar asignación existente
    const handleOpenEditAssignmentModal = (id: string) => {
        setSelectById(id)
        setShowEditModal(true);
    };

    // Cerrar modal
    const handleCloseModal = () => {
        setShowAssignmentModal(false);
    };

    // Manejar éxito de asignación
    const handleAssignmentSuccess = () => {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    // Estadísticas
    const totalAssignments = assignments.length;
    const terminalOnlyAssignments = assignments.filter(
        (a) => a.terminal?.id && !a.cashRegister?.id
    ).length;
    const cajaOnlyAssignments = assignments.filter(
        (a) => a.cashRegister?.id && !a.terminal?.id
    ).length;
    const bothAssignments = assignments.filter(
        (a) => a.terminal?.id && a.cashRegister?.id
    ).length;

    return (
        <div
            className="p-6 space-y-6"
            style={{ color: theme.palette.text.primary }}
        >
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Asignación de Recursos</h1>
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Gestiona las terminales y cajas asignadas a los administradores
                    </p>
                </div>
                <button
                    onClick={handleOpenNewAssignmentModal}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: theme.palette.primary.main }}
                >
                    <UserPlus size={20} />
                    Nueva Asignación
                </button>
            </div>

            {/* Tarjetas de estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div
                    className="rounded-xl p-4"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Total Asignaciones
                            </p>
                            <p className="text-2xl font-bold">{totalAssignments}</p>
                        </div>
                        <Users size={32} style={{ color: theme.palette.primary.main }} />
                    </div>
                </div>

                <div
                    className="rounded-xl p-4"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Solo Terminal
                            </p>
                            <p className="text-2xl font-bold text-blue-600">
                                {terminalOnlyAssignments}
                            </p>
                        </div>
                        <Building size={32} style={{ color: theme.palette.info.main }} />
                    </div>
                </div>

                <div
                    className="rounded-xl p-4"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Solo Caja
                            </p>
                            <p className="text-2xl font-bold text-purple-600">
                                {cajaOnlyAssignments}
                            </p>
                        </div>
                        <CreditCard
                            size={32}
                            style={{ color: theme.palette.secondary.main }}
                        />
                    </div>
                </div>

                <div
                    className="rounded-xl p-4"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Ambos
                            </p>
                            <p className="text-2xl font-bold text-green-600">
                                {bothAssignments}
                            </p>
                        </div>
                        <CheckCircle
                            size={32}
                            style={{ color: theme.palette.success.main }}
                        />
                    </div>
                </div>
            </div>

            {/* Filtros y Búsqueda */}
            <div
                className="rounded-xl p-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex-1 relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                            style={{ color: theme.palette.text.secondary }}
                        />
                        <input
                            type="text"
                            placeholder="Buscar por administrador, terminal o caja..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        />
                    </div>

                    <div className="flex gap-4">
                        <select
                            value={filterAssignmentType}
                            onChange={(e) => setFilterAssignmentType(e.target.value)}
                            className="px-4 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <option value="all">Todas las asignaciones</option>
                            <option value="terminal_only">Solo terminal</option>
                            <option value="caja_only">Solo caja</option>
                            <option value="both">Ambos recursos</option>
                        </select>

                        <select
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                            className="px-4 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <option value="all">Todos los roles</option>
                            <option value="ADMIN">Administrador</option>
                            <option value="SUBADMIN">Subadministrador</option>
                            <option value="COLLABORATOR">Colaborador</option>
                            <option value="CASHIER">Cajero</option>
                            <option value="USER">Usuario</option>
                        </select>

                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setFilterAssignmentType("all");
                                setFilterRole("all");
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                            }}
                        >
                            <Filter size={18} />
                            Limpiar
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabla de asignaciones */}
            <div
                className="rounded-xl overflow-hidden"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                }}
            >
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr style={{ backgroundColor: theme.palette.action.hover }}>
                                <th className="text-left p-4 font-semibold">Administrador</th>
                                <th className="text-left p-4 font-semibold">Rol/Estado</th>
                                <th className="text-left p-4 font-semibold">
                                    Terminal Asignada
                                </th>
                                <th className="text-left p-4 font-semibold">Caja Asignada</th>
                                <th className="text-left p-4 font-semibold">Asignado el</th>
                                <th className="text-left p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAssignments.map((assignment) => (
                                <tr
                                    key={assignment.id}
                                    className="border-b hover:bg-opacity-10"
                                    style={{
                                        borderColor: theme.palette.divider,
                                        backgroundColor:
                                            assignment.terminal?.id && assignment.cashRegister?.id
                                                ? theme.palette.success.main + "05"
                                                : "transparent",
                                    }}
                                >
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                                style={{
                                                    backgroundColor: theme.palette.primary.main + "20",
                                                }}
                                            >
                                                <User
                                                    size={20}
                                                    style={{ color: theme.palette.primary.main }}
                                                />
                                            </div>
                                            <div>
                                                <p className="font-medium">
                                                    {assignment.companyUser.first_name} {assignment.companyUser.last_name}
                                                </p>
                                                <p
                                                    className="text-sm"
                                                    style={{ color: theme.palette.text.secondary }}
                                                >
                                                    {assignment.companyUser.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col gap-1">
                                            <span
                                                className={`text-xs px-2 py-1 rounded-full w-fit ${assignment.companyUser.role.name === "ADMIN"
                                                    ? "bg-purple-500/20 text-purple-600"
                                                    : assignment.companyUser.role.name === "SUBADMIN"
                                                        ? "bg-blue-500/20 text-blue-600"
                                                        : assignment.companyUser.role.name === "CASHIER"
                                                            ? "bg-green-500/20 text-green-600"
                                                            : assignment.companyUser.role.name === "COLLABORATOR"
                                                                ? "bg-yellow-500/20 text-yellow-600"
                                                                : "bg-gray-500/20 text-gray-600"
                                                    }`}
                                            >
                                                {assignment.companyUser.role.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        {assignment.terminal?.id ? (
                                            <div className="flex items-center gap-2">
                                                <Building
                                                    size={16}
                                                    style={{ color: theme.palette.success.main }}
                                                />
                                                <div>
                                                    <p className="font-medium">
                                                        {assignment.terminal.name}
                                                    </p>
                                                    <p
                                                        className="text-xs"
                                                        style={{ color: theme.palette.text.secondary }}
                                                    >
                                                        ID: {assignment.terminal.id}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <Building size={16} />
                                                <span>No asignada</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        {assignment.cashRegister?.id ? (
                                            <div className="flex items-center gap-2">
                                                <CreditCard
                                                    size={16}
                                                    style={{ color: theme.palette.success.main }}
                                                />
                                                <div>
                                                    <p className="font-medium">
                                                        {assignment.cashRegister.code} -{" "}
                                                        {assignment.cashRegister.name}
                                                    </p>
                                                    <p
                                                        className="text-xs"
                                                        style={{ color: theme.palette.text.secondary }}
                                                    >
                                                        ID: {assignment.cashRegister.id}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <CreditCard size={16} />
                                                <span>No asignada</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="text-sm">
                                            <p>{formatDate(assignment.assignedCashRegisterAt)}</p>
                                            <p
                                                className="text-xs"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                Terminal: {formatDate(assignment.assignedTerminalAt)}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() =>
                                                    handleOpenEditAssignmentModal(assignment.id)
                                                }
                                                className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50"
                                                style={{
                                                    backgroundColor: theme.palette.info.main + "20",
                                                    color: theme.palette.info.main,
                                                }}
                                                title="Editar asignación"
                                            >
                                                <Save size={16} />
                                            </button>
                                            <button
                                                onClick={() => {/* handleDeleteAssignment(assignment.id) */ }}
                                                className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50"
                                                style={{
                                                    backgroundColor: theme.palette.error.main + "20",
                                                    color: theme.palette.error.main,
                                                }}
                                                title="Eliminar asignación"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredAssignments.length === 0 && (
                        <div className="text-center py-12">
                            <Users size={48} className="mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">
                                {isLoadingAssignments ? "Cargando asignaciones..." : "No hay asignaciones registradas"}
                            </p>
                            <p
                                className="text-sm mt-2"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                {searchTerm ||
                                    filterAssignmentType !== "all" ||
                                    filterRole !== "all"
                                    ? "Intenta con otros filtros de búsqueda"
                                    : "Crea la primera asignación usando el botón 'Nueva Asignación'"}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal para crear/editar asignación */}
            <CreateAssignmentModal
                isOpen={showAssignmentModal}
                onClose={handleCloseModal}
                onSuccess={handleAssignmentSuccess}
            />
            {/*     const handleOpenEditAssignmentModal = (id: string) => {
        setSelectById(id)
        setShowEditModal(true);
    }; */}
            <EditAssignmentModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                assignmentId={selectById!}
                onSuccess={handleAssignmentSuccess}
            />
            {/* Notificación de éxito */}
            {showSuccess && (
                <div className="fixed top-4 right-4 z-50 animate-slide-in">
                    <div
                        className="rounded-xl p-4 shadow-lg flex items-center gap-3"
                        style={{
                            backgroundColor: theme.palette.success.main,
                            color: "white",
                        }}
                    >
                        <CheckCircle size={24} />
                        <div>
                            <p className="font-medium">¡Operación exitosa!</p>
                            <p className="text-sm opacity-90">
                                La asignación se ha procesado correctamente
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserAssignmentsPage;