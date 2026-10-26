# Respaldo de servicios legacy

Estos archivos se retiraron de `src` el 2026-09-06 porque no tienen importaciones desde código activo y llaman rutas backend inexistentes. Se conservan íntegros para restauración manual si hiciera falta.

- `services/permissions.service.ts` y `hooks/useCheckPermission.ts`: `admin/user/permissions/:permission`.
- `services/admin.service.ts` y `hooks/useAdmin.ts`: `admin/user/all`.
