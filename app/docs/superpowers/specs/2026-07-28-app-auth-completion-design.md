# Cierre integral del Auth de la app

## Objetivo

Completar la seguridad y consistencia del módulo Auth compartido entre la app móvil y el backend después de la fase de sesión y logout.

El trabajo se divide en recuperación de contraseña, protección del login, Google Auth y registro inicial de usuario.

## Límites

- No modificar `prisma/schema.prisma` ni crear migraciones sin autorización adicional.
- No instalar ni actualizar dependencias.
- No tocar el registro interno de conductor.
- No modificar documentos, vehículo, rutas, asientos ni pasos del conductor autenticado.
- El registro cubre únicamente la creación inicial de una cuenta de usuario.
- No modificar módulos funcionales ajenos a Auth.
- No usar Git ni subagentes.

## Fase 1: Recuperación y cambio de contraseña

### Solicitud

- Normalizar el correo antes de buscarlo.
- Responder siempre con un mensaje genérico, exista o no la cuenta.
- Generar el código con `crypto.randomInt`, nunca con `Math.random`.
- Invalidar códigos anteriores pendientes de la misma cuenta antes de crear uno nuevo.
- Mantener la expiración existente de cinco minutos.

### Validación

- Calcular `now` dentro de cada operación.
- Rechazar códigos expirados, usados o ya validados.
- Limitar intentos usando la protección HTTP disponible sin cambiar Prisma.
- No transportar correo ni contraseña entre pantallas después de solicitar el código.

### Restablecimiento

- Exigir que el código haya sido validado.
- Cambiar la contraseña y consumir el código dentro de una transacción.
- Marcar el código como usado.
- Desactivar todas las sesiones activas de la cuenta en la misma transacción.
- Aplicar exactamente las mismas reglas de contraseña que el registro.

### Cambio desde una sesión autenticada

- Verificar la contraseña actual.
- Enviar el mismo código seguro al correo.
- No cambiar la contraseña hasta validar y consumir el código.

## Fase 2: Login y fuerza bruta

- Normalizar el correo.
- Utilizar el mismo mensaje para cuenta inexistente, suspendida y contraseña incorrecta.
- Aplicar un límite específico al endpoint de login además del límite global.
- Registrar todos los intentos sin bloquear la respuesta principal.
- Evitar que las respuestas permitan enumerar correos.
- Reemplazar la desactivación y creación concurrentes de sesión por una transacción secuencial.
- Conservar una sola sesión activa por cuenta.
- No enviar códigos OTP cuando la contraseña sea incorrecta.

La protección sin cambios de esquema combinará `Throttler` por IP con los registros de intentos existentes. Un bloqueo persistente por cuenta requeriría nuevos campos o almacenamiento externo y queda fuera de esta fase sin autorización de Prisma.

## Fase 3: Google Auth

- Continuar verificando firma, audiencia y `email_verified`.
- Normalizar el correo recibido.
- Rechazar cuentas que no estén `Active`.
- Si existe una identidad Google, comprobar que el `providerId` coincide.
- Si una cuenta local ya existe sin identidad Google, vincularla únicamente después de un token Google válido para el mismo correo verificado.
- Crear cuenta, identidad, usuario y datos iniciales mediante una transacción.
- Crear la sesión después de desactivar secuencialmente las anteriores.
- Mantener una sola sesión activa.

## Fase 4: Registro inicial de usuario

- El backend comparará `password` y `confirmPassword`.
- Normalizará y validará el correo.
- Aplicará las mismas reglas de contraseña que la app.
- Creará cuenta, perfil de usuario y datos iniciales de manera atómica.
- No devolverá hashes, tokens ni información interna.
- Después del registro, la app podrá iniciar sesión con las credenciales proporcionadas mediante el flujo normal existente.

No se tocará ningún archivo perteneciente al registro posterior de conductor.

## App móvil

- Unificar mensajes y validaciones con el backend.
- No conservar códigos o contraseñas en almacenamiento persistente.
- Pasar únicamente el código temporal entre validación y restablecimiento.
- Deshabilitar envíos duplicados mientras una operación está cargando.
- Mostrar los errores del intento actual, evitando estados React atrasados.
- Mantener el interceptor Axios como único responsable del bearer token.

## Pruebas

### Backend

- Código seguro, expiración real, validación y uso único.
- Restablecimiento revoca todas las sesiones.
- Respuesta de recuperación no enumera cuentas.
- Login devuelve mensaje genérico y tiene throttling específico.
- Sesión única se crea secuencialmente dentro de una transacción.
- Google rechaza estados no activos e identidades incompatibles.
- Registro rechaza confirmación diferente y no deja cuentas parciales.

### App

- Recuperación no persiste datos sensibles.
- Los formularios aplican las mismas reglas de contraseña.
- Los mensajes muestran el error actual.
- Registro inicial conserva el flujo normal y no entra al registro de conductor.
- Auth y User continúan usando el interceptor central.

## Criterios de aceptación

- El cambio de contraseña invalida todos los tokens anteriores.
- Un código expirado o consumido no puede reutilizarse.
- Login y recuperación no revelan si un correo existe.
- La fuerza bruta queda limitada por IP y endpoint sin cambios de Prisma.
- Cuentas suspendidas o eliminadas no pueden entrar mediante contraseña ni Google.
- Solo existe una sesión activa por cuenta.
- El registro inicial es atómico.
- El registro interno del conductor permanece sin modificaciones.
