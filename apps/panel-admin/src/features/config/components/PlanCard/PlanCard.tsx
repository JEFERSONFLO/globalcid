import { Edit as EditIcon, Delete as DeleteIcon, Restore as RestoreIcon } from "@mui/icons-material";
import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    List,
    ListItem,
    ListItemText,
    Typography,
    Chip
} from "@mui/material";
import type { Plan, Status } from "../../../../components/bus-rental/interfaces/pricing.interface";

interface Props {
    plan: Plan;
    onEdit: (plan: Plan) => void;
    onDelete: (id: string, status: Status) => void; // se usa tanto para eliminar como activar
}

export const PlanCard = ({ plan, onEdit, onDelete }: Props) => {
    const getVehicleLimitText = () => {
        if (plan.unlimitedVehicles) return "Vehículos ilimitados";
        return `Hasta ${plan.maxVehicles} vehículos`;
    };

    const isActive = plan.status === "Active";

    return (
        <Card
            className="h-full flex flex-col"
            sx={{
                border: "1px solid rgba(0,0,0,0.12)",
                borderRadius: 2,
                transition: "0.2s",
                "&:hover": { boxShadow: 3 },
            }}
        >
            <CardContent className="flex flex-col flex-1 space-y-3">

                {/* ESTADO */}
                <Chip
                    label={isActive ? "Activo" : "Eliminado"}
                    color={isActive ? "success" : "error"}
                    size="small"
                    sx={{ alignSelf: "flex-start", fontWeight: 600 }}
                />

                {/* TÍTULO */}
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {plan.name}
                </Typography>

                {/* DESCRIPCIÓN */}
                <Typography variant="body2" color="text.secondary">
                    {plan.description}
                </Typography>

                {/* PRECIO */}
                <Box className="pt-1 pb-2">
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                        ${plan.cost}
                        <Typography component="span" variant="subtitle2" color="text.secondary">
                            &nbsp;/ mes
                        </Typography>
                    </Typography>

                    {plan.hasAnnual && plan.discount > 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            Anual: {(plan.cost * 12) - (plan.cost * 12 * (plan.discount / 100))}
                            &nbsp;— ahorra {plan.discount}%
                        </Typography>
                    )}
                </Box>
                {/* tipo  */}
                <Divider />

                {/* LISTA DE BENEFICIOS */}
                <List dense sx={{ py: 0 }}>
                    <ListItem>
                        <ListItemText
                            primary={getVehicleLimitText()}
                            primaryTypographyProps={{ variant: "body2" }}
                        />
                    </ListItem>

                    <ListItem>
                        <ListItemText
                            primary={`Tipo: ${plan.type}`}
                            primaryTypographyProps={{ variant: "body2" }}
                        />
                    </ListItem>
                    <ListItem>
                        <ListItemText
                            primary={`Tipo de facturación: ${plan.billingType}`}
                            primaryTypographyProps={{ variant: "body2" }}
                        />
                    </ListItem>
                    {plan.hasMonthly && (
                        <ListItem>
                            <ListItemText
                                primary="✓ Pago mensual disponible"
                                primaryTypographyProps={{ variant: "body2" }}
                            />
                        </ListItem>
                    )}

                    {plan.hasAnnual && (
                        <ListItem>
                            <ListItemText
                                primary="✓ Pago anual disponible"
                                primaryTypographyProps={{ variant: "body2" }}
                            />
                        </ListItem>
                    )}
                </List>

                <Divider />

                {/* BOTONES */}
                <div className="mt-auto flex items-center gap-2 pt-2">
                    <Button
                        variant="outlined"
                        fullWidth
                        startIcon={<EditIcon />}
                        onClick={() => onEdit(plan)}
                        sx={{ textTransform: "none", fontWeight: 500 }}
                    >
                        Editar
                    </Button>

                    {/* BOTÓN DINÁMICO SEGÚN STATUS */}
                    <Button
                        variant="outlined"
                        fullWidth
                        color={isActive ? "error" : "success"}
                        startIcon={isActive ? <DeleteIcon /> : <RestoreIcon />}
                        onClick={() => onDelete(plan.id, plan.status)}
                        sx={{ textTransform: "none", fontWeight: 500 }}
                    >
                        {isActive ? "Eliminar" : "Activar"}
                    </Button>
                </div>

            </CardContent>
        </Card>
    );
};
