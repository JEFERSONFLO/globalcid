# Task 8 — Revisión independiente

## Veredictos

- **Especificación:** ❌
- **Calidad:** Findings
- **Gate:** Rejected

## Hallazgos

### [Important] La identidad se toma de un campo que el endpoint de acceso no devuelve y deja inutilizable todo el ciclo de vida

**Referencias:**

- `FE:src/features/users/admin/pages/AdminPage.tsx:99-112`
- `FE:src/features/users/admin/pages/AdminPage.tsx:222-294`
- `FE:src/features/users/admin/pages/AdminPage.tsx:342-347`
- `FE:src/interfaces/access.interface.ts:11-15`
- `FE:src/features/users/staff-administrators/contracts/staff-administrators.contract.ts:155-192`
- `src/infrastructure/persistence/prisma/admin/access/prismaaccess.repository.ts:15-52`
- `FE:src/features/Perfil/interface/perfil.interface.ts:1-9`
- `FE:src/features/Perfil/service/user.me.service.ts:4-9`
- `FE:src/features/Perfil/hook/useUserMe.ts:6-12`
- `FE:src/components/layouts/_headet.tsx:14-17`
- `src/infrastructure/persistence/prisma/admin/admin/admin.repository.ts:156-177`

`AdminPage` obtiene `currentAccountId` únicamente de
`accessQuery.data?.accountId`. Ese campo se hizo opcional en el tipo frontend,
pero no existe en la respuesta real de `GET /admin/my/access`: el repositorio
retorna solamente `role` y `permissions`. Por tanto, con el backend actual
`currentAccountId` siempre queda ausente.

La consecuencia no es solo una degradación temporal. El helper retorna todas
las decisiones en `false` cuando falta el ID y la tabla renderiza los botones
exclusivamente desde esas decisiones. Así, aun cuando la cuenta autenticada
tenga `change_admin_role`, `suspend_admin`, `delete_admin` o
`reactivate_admin`, nunca puede cambiar roles, suspender, eliminar ni reactivar
ninguna cuenta. La advertencia visible describe el bloqueo, pero no satisface
los flujos de ciclo de vida exigidos por el brief.

No hace falta ampliar el backend para resolverlo. El contrato de perfil
existente declara `UserResponse.id`, `userMe()` consulta
`GET /admin/user/me`, y el backend selecciona ese `id` directamente de
`staffAccount`. Además, el layout ya monta `userMe()` en el header con la misma
query key `["user"]`, por lo que `AdminPage` puede consumir/componer ese ID con
los permisos de `useAccess()` y conservar el comportamiento fail-closed
mientras identidad o permisos estén pendientes o fallen.

El gate requiere conectar esa identidad real, mantener la autoprotección con
el ID de `StaffAccount` y demostrar que un usuario autorizado obtiene las
acciones correspondientes sin habilitar acciones sobre sí mismo. El campo
opcional `accountId` en `RolePermissionsResponse` no debe presentarse como
parte del contrato actual salvo que el backend realmente lo incorpore.

## Conformidad restante revisada

Fuera del hallazgo bloqueante, la inspección estática confirmó que:

- página, límite, búsqueda, estado y rol se envían mediante el hook Staff
  canónico y los cambios de filtro/límite vuelven a la página 1;
- la tabla muestra nombre, email, teléfono, rol, estado, último acceso y fecha
  de creación con las etiquetas de estado requeridas;
- las mutaciones son reales, sin `onMutate`, `setQueryData` ni éxito simulado;
- suspensión y eliminación exigen diálogo de confirmación;
- reactivación y cambio de rol validan estado y rol asignable, y el nombre
  exacto `Suspendido` se excluye defensivamente;
- los errores mantienen el estado local de página/filtros, dejan abierto el
  diálogo de mutación y muestran mensajes genéricos;
- la ruta conserva `requiredPermissions: ["view_admin"]`;
- las pruebas puras cubren self, estados, claves de permiso aisladas, rol
  obligatorio y exclusión de `Suspendido`.

## Evaluación de evidencia

La prueba fail-closed de identidad ausente es válida como defensa, pero no
demuestra la composición de identidad usada por la pantalla. En el estado
actual termina consolidando el bloqueo permanente provocado por el contrato
ficticio `accountId?`. Por ello, los resultados GREEN 22/22, TypeScript
focalizado y Vite declarados no bastan para aprobar el comportamiento
integrado.

La revisión fue estática y abarcó íntegramente `task-8-brief.md`,
`task-8-report.md`, `task-8-review-package.md`, `AdminPage`, los tres diálogos,
contratos, pruebas, servicio y hooks Staff, ruta, tabla/filtros compartidos,
paquete de scripts, contrato/hook/servicio de acceso y el flujo de perfil
frontend/backend. No se relanzaron pruebas, TypeScript, build, lint ni formato,
conforme a la instrucción expresa.
