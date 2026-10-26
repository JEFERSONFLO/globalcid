# Diseño de corrección del modo conductor

## Objetivo

Corregir el acceso desde Perfil → Configuración → Modo conductor para que la
aplicación consulte el estado real del conductor y continúe por el panel, el
paso pendiente o el mensaje correspondiente.

## Causa confirmada

El frontend consume `GET /driver/valid/status`, pero el backend no expone esa
ruta. La lógica ya existe en:

1. `DriverUseCase.driverValid(accountId)`.
2. `PrismaDrivertripsRepository.driverValid(accountId)`.

Además, el tipo de pasos del servicio frontend contiene nombres que no
corresponden al enum `DriverRegistrationStep` de Prisma.

## Contrato backend

Se añadirá `GET /driver/valid/status` a `DriverController`, antes de la ruta
dinámica `GET /driver/:id`.

La ruta:

- usará `@ApiBearerAuth("access-token")`;
- usará `@UseGuards(JwtGuard)`;
- obtendrá la cuenta con `@CurrentAccount()`;
- delegará en `DriverUseCase.driverValid(account.id)`;
- no consultará Prisma directamente desde el controller;
- no duplicará lógica existente del caso de uso o repositorio.

La respuesta será una de estas formas:

```ts
{ status: "noaccount" }
```

o:

```ts
{
  status: "Pending" | "Approved" | "Rejected";
  step:
    | "SELECT_SEAT_VEHICLE"
    | "FACE_VERIFICATION"
    | "VEHICLE"
    | "VEHICLE_DOCUMENTS"
    | "VEHICLE_GALLERY"
    | "ROUTES_VEHICLE"
    | "COMPLETED";
}
```

## Decisión de navegación frontend

- `Approved`: guardar `isDriverMode = true` y reemplazar la vista por
  `/(tabs)/mod/driver/dashboard/dashboard`.
- `Pending` con paso distinto de `COMPLETED`: guardar `isDriverMode = false` y
  navegar a `/register/driver-account/registerAccountDriver` enviando
  `stepsItem` con el paso recibido.
- `Pending` con `COMPLETED`: mantener modo pasajero y mostrar “Cuenta pendiente”.
- `Rejected`: mantener modo pasajero y mostrar “Cuenta rechazada”.
- `noaccount`: mantener modo pasajero y navegar al registro con
  `stepsItem: "PROFILE_INITIAL"`.
- Respuesta desconocida: mantener modo pasajero y mostrar un error de estado.
- Error HTTP o de red: mantener modo pasajero, permanecer en Perfil y mostrar
  un error operativo.

La decisión se modelará como una función pura para probar todas las ramas sin
depender de navegación o componentes visuales.

## Consulta y estado de carga

`useValidStatusDriver` no consultará automáticamente al montar Perfil. La
consulta se ejecutará al pulsar “Modo conductor”. El indicador existente se
mostrará únicamente durante esa acción.

El servicio usará el interceptor central de `api`; no leerá el token ni
construirá manualmente `Authorization`.

## Restricciones

- No cambiar diseño, textos visibles existentes ni colores.
- No modificar el esquema Prisma.
- No agregar endpoints alternativos.
- No usar Git ni subagentes.
- Mantener el backend dentro de sus capas actuales.

## Verificación

Se escribirán primero pruebas que fallen para:

- la ruta autenticada del controller;
- la delegación al caso de uso;
- el contrato exacto de pasos backend/frontend;
- las seis decisiones de navegación y alerta;
- la consulta bajo demanda;
- la ausencia de bearer manual en el servicio.

Después se ejecutarán pruebas enfocadas, TypeScript y ESLint del frontend, y la
suite del backend. La validación final se realizará manualmente desde Perfil
con el usuario operando la aplicación.
