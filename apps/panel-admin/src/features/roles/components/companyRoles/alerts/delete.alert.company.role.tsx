import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle
} from "@mui/material";
import {
    Trash2
} from "lucide-react";
import type { RoleResponse } from "../../../interface/role.comapnies.interface";


interface DeleteAlertCompanyRoleProps {
    showDeleteConfirm: boolean
    setShowDeleteConfirm: (param: boolean) => void
    theme: any
    selectedRole: RoleResponse
}

const DeleteAlertCompanyRole = ({
    showDeleteConfirm,
    setShowDeleteConfirm,
    theme,
    selectedRole
}: DeleteAlertCompanyRoleProps) => {
    const handleDeleteRole = (id: string) => {
        console.log("eliminar", id)
    }
    return (

        <Dialog
            open={showDeleteConfirm}
            onClose={() => setShowDeleteConfirm(false)}
        >
            <DialogTitle>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        color: theme.palette.error.main,
                    }}
                >
                    <Trash2 size={24} />
                    Confirmar Eliminación
                </div>
            </DialogTitle>
            <DialogContent>
                <Alert severity="warning" style={{ marginBottom: "16px" }}>
                    Esta acción eliminará el rol y todas las asignaciones asociadas.
                </Alert>
                <p style={{ margin: 0, color: theme.palette.text.primary }}>
                    ¿Estás seguro de que deseas eliminar el rol "
                    <strong>{selectedRole?.name}</strong>"
                    {selectedRole.company?.name !== "Sin compañía" && (
                        <>
                            {" "}
                            de la compañía "<strong>{selectedRole?.company?.name}</strong>"
                        </>
                    )}
                    ?
                </p>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setShowDeleteConfirm(false)} color="inherit">
                    Cancelar
                </Button>
                <Button
                    onClick={() => selectedRole && handleDeleteRole(selectedRole.id)}
                    variant="contained"
                    color="error"
                >
                    Eliminar Rol
                </Button>
            </DialogActions>
        </Dialog>
    )
}
export default DeleteAlertCompanyRole