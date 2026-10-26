# Task 3 — Fix round 1 review

## Veredictos

- **P2002 por email concurrente:** ADDRESSED
- **`null` en strings opcionales:** ADDRESSED
- **Nueva rotura Critical/Important:** Ninguna

## Revisión acotada

1. **P2002 — ADDRESSED.** La preconsulta se conserva y
   `tx.staffAccount.create` queda dentro de un `try/catch` que traduce
   `PrismaClientKnownRequestError` con código `P2002` a
   `ConflictException('STAFF_EMAIL_ALREADY_EXISTS')`; cualquier otro error se
   relanza
   (`src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:106-147`).
   La prueba reproduce la carrera con una instancia real del error Prisma,
   mantiene la preconsulta sin coincidencias y exige el `409` y código estables
   (`src/admin-staff-administrators-write.spec.ts:273-295`).

2. **`null` — ADDRESSED.** Los cuatro campos opcionales de escritura usan
   `@ValidateIf((_object, value) => value !== undefined)`: la omisión sigue
   permitida, mientras `null` ya ejecuta `@IsString()` y, para teléfono,
   `@Matches(/^\d{9}$/)`
   (`src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts:95-98`,
   `:114-128`). La prueba cubre `phone` en creación y `firstName`, `lastName` y
   `phone` en actualización con valor `null`
   (`src/admin-staff-administrators-write.spec.ts:165-187`).

El fortalecimiento adicional verifica la selección pública cerrada y el costo
bcrypt de 10 rondas
(`src/admin-staff-administrators-write.spec.ts:198-256`). Se revisaron
íntegramente el paquete, el reporte actualizado y los tres archivos indicados.
No se reejecutaron tests ni build.
