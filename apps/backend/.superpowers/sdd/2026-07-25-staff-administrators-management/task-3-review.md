# Task 3 — Revisión

## Veredictos

- **Especificación:** ❌
- **Calidad:** Findings

## Hallazgos

1. **Severidad media — El error de email duplicado no conserva el contrato
   estable ante concurrencia.** `create()` primero consulta el email y después
   inserta la cuenta
   (`src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:106-118`),
   pero no traduce el error de unicidad que puede lanzar Prisma al ejecutar
   `staffAccount.create`. Como `StaffAccount.email` es único
   (`prisma/schema.prisma:59`), dos solicitudes concurrentes pueden superar
   ambas el `findUnique`; una termina con `P2002` y, al no existir un `catch`,
   sale como error interno en vez de `409 STAFF_EMAIL_ALREADY_EXISTS`. Esto
   incumple el requisito explícito para duplicados. La preconsulta puede
   mantenerse para el caso normal, pero el límite de persistencia también debe
   convertir el conflicto de unicidad del campo `email` al error HTTP estable.

2. **Severidad media — Los campos opcionales aceptan `null`, aunque los
   contratos solo permiten string u omisión.** `@IsOptional()` omite el resto
   de validadores tanto para `undefined` como para `null`; por ello `phone:
   null` pasa los DTO de creación y actualización sin cumplir los nueve
   dígitos, y `firstName: null`/`lastName: null` también pasan el DTO de
   actualización
   (`src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts:94-97`,
   `:113-127`). En creación/actualización del teléfono esto permite guardar
   `null`, pese al contrato `phone?: string`; para nombres, el repositorio
   intenta escribir `null` en columnas obligatorias y puede convertir una
   entrada inválida en un error de persistencia
   (`src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:147-165`).
   Debe omitirse la validación solo cuando el valor sea `undefined`, no cuando
   sea `null`.

3. **Severidad baja — La prueba de creación puede seguir verde aunque se
   debiliten dos garantías explícitas.** El mock de `staffAccount.create`
   siempre devuelve un objeto preparado sin secretos, así que comprobar el
   resultado serializado no detectaría que el `select` real empezara a incluir
   `password` u otro campo sensible; además `compare()` confirma la contraseña,
   pero no las 10 rondas de bcrypt
   (`src/admin-staff-administrators-write.spec.ts:132`,
   `:173-205`). Conviene inspeccionar el argumento `select` y verificar el costo
   del hash. Tampoco hay casos `null` ni una simulación de `P2002`, por lo que
   los dos incumplimientos anteriores no están cubiertos.

## Cobertura de la revisión

Se revisaron íntegramente el brief, el reporte, el paquete y los seis archivos
de Task 3. No se reejecutaron tests ni build. La implementación sí usa
transacciones para las escrituras; limita la actualización a nombre, apellido
y teléfono; impide el auto-cambio de rol; exige cuenta activa para cambiarlo;
rechaza roles no asignables; revoca las sesiones administrativas activas; usa
la metadata requerida y mantiene la ruta específica antes de `:id`. La
selección pública actual no expone secretos, no hay logs sensibles ni tablas
fuera del alcance, y el módulo permanece sin wiring en `AdminModule`. El
reporte contiene evidencia RED, GREEN, regresiones y build, pero esa evidencia
no cubre los hallazgos anteriores.
