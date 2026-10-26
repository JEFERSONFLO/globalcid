import { z } from "zod";

export const recoverPassword = z.object({
  email: z.string().email("Correo inválido"),
});
export type RecoverPasswordDto = z.infer<typeof recoverPassword>;

export const validateRecoverPasswordDto = z.object({
  code: z
    .string()
    .length(6, { message: "El código debe tener exactamente 6 caracteres" })
    .regex(/^[a-zA-Z0-9]{6}$/, {
      message: "El código solo debe contener letras y números",
    }),
});
export type ValidateRecoverPasswordDto = z.infer<
  typeof validateRecoverPasswordDto
>;

export const resetPassword = validateRecoverPasswordDto.extend({
  password: z
    .string()
    .min(8, { message: "La contraseña debe tener al menos 8 caracteres" })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
      message:
        "La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial",
    }),
});
export type ResetPassword = z.infer<typeof resetPassword>;
