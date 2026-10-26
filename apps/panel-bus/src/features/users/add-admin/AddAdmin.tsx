import { Alert, Box, Container, Snackbar, Stack } from "@mui/material";
import { useState } from "react";
import axios from "axios";
import { ReusableForm } from "../../../ui/form/ReusableForm";
import { initialValues } from "./form/initialValues";
import { formSections } from "./form/sections";
import { sideInfo } from "./form/sideInfo";
import { validationSchema } from "./form/validationSchema";
import { useCreateAdmin } from "./hook/useAdmin";
import type { AdminFormValues } from "./types/admins.types";

const AddAdmin = () => {
    const { mutate: createAdmin, isError, isLoading } = useCreateAdmin();
    const [successMessage, setSuccessMessage] = useState<string>("");
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [formError, setFormError] = useState("");
    const handleSubmit = ({ confirmPassword: _confirmPassword, ...user }: AdminFormValues) => {
        void _confirmPassword; // Solo se utiliza para validar el formulario.
        setFormError("");
        createAdmin({
            ...user,
            phone: user.phone?.trim() || undefined,
            address: user.address?.trim() || undefined,
        }, {
            onSuccess: (data) => {
                const message =
                    (data && (data.message || data.msg || data.success)) ||
                    "Usuario creado correctamente";
                setSuccessMessage(message);
                setOpenSnackbar(true);
            },
            onError: (err: any) => {
                let errorMessage = "❌ Ocurrió un error desconocido";

                const details = axios.isAxiosError(err) ? err.response?.data : undefined;
                const message = details?.message ?? details?.msg;
                if (Array.isArray(message)) {
                    errorMessage = message.join(". ");
                } else if (typeof message === "string") {
                    errorMessage = message;
                } else if (err instanceof Error) {
                    errorMessage = err.message;
                }
                setFormError(errorMessage);
            },
        });
    };
    return (
        <>

            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Stack spacing={3}>
                    <ReusableForm
                        title="Agregar usuario"
                        description="Registra un usuario de tu empresa y asígnale un rol disponible."
                        initialValues={initialValues}
                        validationSchema={validationSchema}
                        onSubmit={handleSubmit}
                        sections={formSections}
                        sideInfo={sideInfo}
                        submitButtonProps={{
                            disabled: isLoading,
                            loading: isLoading,
                        }}
                    />
                    {isError && formError && (
                        <Box role="alert" sx={{ color: "error.main", mt: 2 }}>
                            {formError}
                        </Box>
                    )}
                </Stack>
            </Container>
            {/* Snackbar de éxito */}
            <Snackbar
                open={openSnackbar}
                autoHideDuration={4000}
                onClose={() => setOpenSnackbar(false)}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert
                    onClose={() => setOpenSnackbar(false)}
                    severity="success"
                    sx={{ width: "100%" }}
                >
                    {successMessage}
                </Alert>
            </Snackbar>
        </>
    );
};
export default AddAdmin;
