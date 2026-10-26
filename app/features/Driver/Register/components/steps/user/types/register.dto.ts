import { z } from "zod";

export const register = z
  .object({
    first_name: z.string().min(1, { message: "El nombre es requerido" }),
    last_name: z.string().min(1, { message: "El apellido es requerido" }),
    email: z.string().email({ message: "Correo electrónico inválido" }),
    password: z
      .string()
      .min(8, { message: "La contraseña debe tener al menos 8 caracteres" })
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
        message:
          "La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial",
      }),
    confirmPassword: z.string(),
    phone: z
      .string()
      .min(7, { message: "Número de teléfono demasiado corto" })
      .max(15, { message: "Número de teléfono demasiado largo" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });
export type RegisterDto = z.infer<typeof register>;
