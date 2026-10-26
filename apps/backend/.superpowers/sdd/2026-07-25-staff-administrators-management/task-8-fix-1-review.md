# Task 8 fix round 1 — Revisión independiente

## Veredicto del hallazgo original

**ADDRESSED.**

`AdminPage` ya no espera `accountId` de Access. Obtiene el perfil mediante
`userMe()`, entrega `profileQuery.data.id` al adaptador de acciones y conserva
los permisos exclusivamente desde `useAccess()`:

- `FE:src/features/users/admin/pages/AdminPage.tsx:101-114`
- `FE:src/features/users/admin/pages/AdminPage.tsx:226-235`
- `FE:src/features/users/staff-administrators/contracts/staff-administrators.contract.ts:201-210`

El campo inexistente también fue retirado de
`RolePermissionsResponse` (`FE:src/interfaces/access.interface.ts:11-14`).
El adaptador opera fail-closed durante carga/refetch o error, y la pantalla
muestra estados de espera y reintento (`FE:src/features/users/admin/pages/AdminPage.tsx:348-375`).
El fetch de perfil ya no imprime la respuesta completa
(`FE:src/features/Perfil/service/user.me.service.ts:4-8`).

## Nuevos hallazgos Critical/Important

### [Important] El ID de perfil no se limpia al cambiar de sesión y puede romper la autoprotección

**Referencias:**

- `FE:src/features/Perfil/hook/useUserMe.ts:6-12`
- `FE:src/services/queryClient.ts:3-9`
- `FE:src/services/logout.service.ts:7-14`
- `FE:src/services/axiosInstance.ts:22-26`
- `FE:src/features/auth/auth/hooks/useLogin.ts:5-15`
- `FE:src/features/users/admin/pages/AdminPage.tsx:101-114`
- `FE:src/features/users/admin/pages/AdminPage.tsx:226-235`
- `FE:src/features/users/staff-administrators/contracts/staff-administrators.contract.ts:181-197`

La identidad ahora depende de la query global `["user"]`, que mantiene el
perfil fresco durante cinco minutos. Sin embargo,
`clearPrivateSessionCache()` elimina Access, sesión y permisos, pero no
`["user"]`; el interceptor de 401 tampoco la elimina y el login no la
reinicia.

Por ello, después de cerrar sesión e iniciar inmediatamente con otra cuenta,
el nuevo layout puede reutilizar como dato fresco el perfil de la cuenta
anterior sin ejecutar un refetch. En ese caso `profileLoading` e
`profileQuery.isError` son ambos falsos, así que el adaptador acepta el ID
retenido. Los permisos sí corresponden a la sesión nueva porque la query
Access se limpia. La comparación self queda entonces invertida: protege la
fila de la cuenta anterior y puede mostrar cambiar rol, suspender o eliminar
para la cuenta actualmente autenticada.

El backend puede rechazar finalmente una autoacción, pero Task 8 exige que la
UI derive acciones con el ID actual y no las ofrezca sobre self. El fix debe
hacer que la identidad de perfil sea propia de la sesión, como mínimo
retirando `["user"]` de la caché en logout/401 (y en cualquier transición de
sesión equivalente), o forzando una recarga cuya fase de fetch mantenga las
acciones fail-closed. La prueba del adaptador con `loading`/`failed` no cubre
un perfil ajeno que TanStack considera todavía fresco.

## Gate

- **Hallazgo original:** ADDRESSED
- **Nuevos Critical:** ninguno
- **Nuevos Important:** 1
- **Gate:** Rejected

La revisión fue estática y se limitó al paquete Fix 1, el reporte actualizado
y los archivos actuales de `AdminPage`, perfil, Access, contrato/helper,
pruebas y ciclo de caché de autenticación. No se relanzaron tests, TypeScript,
build, lint ni formato, conforme a la instrucción expresa.
