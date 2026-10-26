# Diseño de verificación adaptativa del login administrativo

## Objetivo

Adaptar el login del panel para completar el desafío de correo implementado por el
backend. El campo del código permanece oculto durante un login normal y solo aparece
cuando `POST /auth/login` responde con `LOGIN_VERIFICATION_REQUIRED`.

## Flujo

1. El formulario envía `email`, `password` y `remember_session`.
2. Un login exitoso conserva el comportamiento actual y recarga la aplicación.
3. `INVALID_CREDENTIALS` muestra un mensaje genérico sin revelar si existe la cuenta.
4. `LOGIN_VERIFICATION_REQUIRED` conserva las credenciales únicamente en memoria,
   deja de renderizar los campos de correo, contraseña y `remember_session`, y
   muestra el campo `verification_code`.
5. El código acepta únicamente seis dígitos y se reenvía al mismo endpoint junto con
   las credenciales originales.
6. `INVALID_VERIFICATION_CODE` mantiene visible el campo y muestra el error.
7. Un botón permite abandonar el desafío, limpiar código/errores y volver a editar
   las credenciales.
8. Un `429` muestra un mensaje específico para esperar antes de reintentar.

## Componentes

- `LoginInterface` agrega `verification_code?: string`.
- `auth.service.ts` construye y envía el payload completo sin registrar errores que
  puedan contener datos de la solicitud.
- Un helper puro traduce los errores Axios a códigos y mensajes seguros.
- `useLogin` mantiene la mutación y expone `mutateAsync`.
- `login.tsx` controla si el desafío está activo, conserva el código y decide cuándo
  recargar.
- `form.login.tsx` presenta dos estados excluyentes: el formulario de credenciales
  durante el login normal o el campo OTP accesible con
  `autocomplete="one-time-code"` durante el desafío.
- Al abandonar el desafío, el formulario de credenciales vuelve a renderizarse con
  los valores que permanecieron en memoria; ningún dato sensible se persiste en
  `localStorage` ni `sessionStorage`.

## Validación y pruebas

- El código se normaliza a dígitos y se limita a seis caracteres.
- El submit queda deshabilitado si el desafío está activo y el código no tiene seis
  dígitos.
- Una prueba de presentación verifica que los campos de correo, contraseña y
  `remember_session` no pertenecen al estado visible del desafío OTP.
- El runner nativo de Node cubre la construcción del payload y la traducción de los
  códigos de error sin agregar dependencias.
- ESLint, TypeScript y Vite verifican la integración completa.
