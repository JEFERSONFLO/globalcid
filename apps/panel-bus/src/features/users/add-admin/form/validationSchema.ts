import * as Yup from "yup";

export const validationSchema = Yup.object().shape({
  dni: Yup.string()
    .matches(/^[0-9]{8}$/, "DNI debe tener 8 dígitos")
    .required("DNI es requerido"),
  first_name: Yup.string().required("Nombre es requerido"),
  last_name: Yup.string().required("Apellido es requerido"),
  email: Yup.string().email("Email inválido").required("Email es requerido"),
  phone: Yup.string().matches(/^\d{9}$/, { message: "El teléfono debe tener 9 dígitos", excludeEmptyString: true }),
  address: Yup.string(),
  password: Yup.string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      "Debe contener mayúscula, minúscula, número y carácter especial"
    )
    .required("Contraseña es requerida"),
  role: Yup.string().required("Selecciona un rol"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden")
    .required("Confirme su contraseña"),
});