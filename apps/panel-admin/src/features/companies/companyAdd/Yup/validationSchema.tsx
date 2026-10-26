import * as Yup from "yup";
// Esquema de validación
export const validationSchema = Yup.object().shape({
    company_email: Yup.string()
        .email("Email inválido")
        .required("Email de empresa es requerido"),
    user_email: Yup.string()
        .email("Email inválido")
        .required("Email de administrador es requerido"),
    payer_email: Yup.string()
        .email("Email inválido")
        .required("Email del pagador es requerido"),
    subscriptionId: Yup.string().required("Plan de suscripción es requerido"),
    company_name: Yup.string().required("Nombre de empresa es requerido"),
    ruc_nit: Yup.string()
        .matches(/^[0-9]{11}$/, "RUC/NIT debe tener 11 dígitos")
        .required("RUC/NIT es requerido"),
    phone: Yup.string().required("Teléfono es requerido"),
    address: Yup.string().required("Dirección es requerida"),
    contact_person: Yup.string().required("Persona de contacto es requerida"),
    user_name: Yup.string().required("Nombre del administrador es requerido"),
    user_phone: Yup.string().required("Teléfono del administrador es requerido"),
    use_same_email: Yup.boolean(),
});