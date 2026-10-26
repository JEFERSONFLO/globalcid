# Task 8 fix round 2 — Revisión independiente

## Veredicto del hallazgo

**ADDRESSED.**

La identidad de perfil ya forma parte de la política central de caché privada:
`privateSessionQueryKeys.profile` representa `["user"]` y
`clearPrivateSessionCache` elimina esa familia junto con Access, sesión y
permisos (`FE:src/services/queryClient.ts:4-17`).

La limpieza está conectada en los dos límites requeridos:

- un logout exitoso o respondido con 401 pasa por
  `clearPrivateSessionCacheForLogout`, mientras los errores reintentables se
  propagan sin limpiar (`FE:src/services/logout.service.ts:6-13`;
  `FE:src/services/queryClient.ts:19-25`;
  `FE:src/features/auth/logout/logout.contract.ts:1-8`);
- un 401 global ajeno a login/check-session/logout limpia las cuatro familias
  y después conserva únicamente el sentinel no sensible
  `auth-session = { ok: false }`
  (`FE:src/services/axiosInstance.ts:16-34`).

Perfil, Access y sesión consumen las claves centralizadas
(`FE:src/features/Perfil/hook/useUserMe.ts:4-13,19-24,34-42`;
`FE:src/hooks/useAccess.ts:6-17`;
`FE:src/hooks/useAuthCheck.ts:3-13`). Por tanto, una sesión posterior ya no
puede considerar fresco el `StaffAccount.id` almacenado por la sesión anterior.

## Nuevos hallazgos Critical/Important

No se encontraron nuevos hallazgos Critical ni Important en el alcance de Fix
2.

La prueba usa instancias reales de `QueryClient` y comprueba que la limpieza
retira `auth-session`, `access`, `permission` y `user` sin borrar una query
pública (`FE:src/features/auth/logout/private-session-cache.test.mjs:1-24`).
También cubre la preservación ante 403/red y la limpieza ante éxito/401
(`FE:src/features/auth/logout/private-session-cache.test.mjs:26-57`). Aunque
no enumera un fixture 5xx, la implementación clasifica como completado
exclusivamente el caso sin error y el 401; por inspección, 5xx sigue la misma
ruta reintentable y preserva la caché.

## Gate

- **Hallazgo de caché de identidad:** ADDRESSED
- **Nuevos Critical:** ninguno
- **Nuevos Important:** ninguno
- **Gate:** Approved

La revisión fue estática y se limitó al paquete Fix 2, el reporte actualizado,
la política de query keys, logout, interceptor Axios, contratos y hooks de
auth/access/perfil, la prueba de caché privada y el script que la registra. No
se relanzaron tests, TypeScript, build, lint ni formato, conforme a la
instrucción expresa.
