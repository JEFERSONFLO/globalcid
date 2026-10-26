# User and Company Generic Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mover las cargas de avatar y APK desde sus controllers hacia `UserUseCase` y `CompanyUseCase`, usando `FileUploadService.uploadGeneric`.

**Architecture:** Los controllers conservarán los interceptores multipart y delegarán archivo, DTO e identidad autenticada. Cada use case configurará la carga genérica, incorporará la URL al DTO y ejecutará la persistencia existente.

**Tech Stack:** NestJS 11, TypeScript 6, Jest 30, Multer, SFTP.

## Global Constraints

- Modificar únicamente el flujo de `UserController` y `CompanyController`.
- No modificar `RegisterDriverController`.
- Conservar endpoints, campos multipart, rutas remotas, URLs, MIME y nombres actuales.
- Conservar intactos los métodos especializados de `FileUploadService`.
- Mantener opcionales tanto el avatar como el APK.

---

### Task 1: Mover el avatar a UserUseCase

**Files:**
- Create: `src/aplication/use-cases/app/user/user.use-case.spec.ts`
- Modify: `src/aplication/use-cases/app/user/user.use-case.ts`
- Modify: `src/presentation/rest/app/user/user.controller.ts`

**Interfaces:**
- Consumes: `FileUploadService.uploadGeneric(file, options): Promise<string>`.
- Produces: `updateMe(accountId: string, data: UserUpdateDto, avatarFile?: Express.Multer.File)`.

- [ ] **Step 1: Escribir pruebas RED**

Probar que un avatar genera `/Files/{accountId}/Avatar`, nombre `avatar-{timestamp}{extension}` y que la URL queda en el DTO enviado al repositorio. Probar por separado que sin archivo no se llama al servicio y se persisten los demás campos.

- [ ] **Step 2: Verificar RED**

Run: `pnpm test -- --runInBand aplication/use-cases/app/user/user.use-case.spec.ts`

Expected: FAIL porque `UserUseCase` aún no recibe `FileUploadService` ni procesa el tercer argumento.

- [ ] **Step 3: Implementar GREEN**

Inyectar `FileUploadService`, llamar `uploadGeneric` únicamente cuando exista archivo y asignar `data.avatar`. Cambiar el controller para delegar `account.id`, `data` y `avatarFile`, eliminando sus dependencias directas de carga.

- [ ] **Step 4: Verificar GREEN**

Run: `pnpm test -- --runInBand aplication/use-cases/app/user/user.use-case.spec.ts`

Expected: PASS.

### Task 2: Mover el APK a CompanyUseCase

**Files:**
- Create: `src/aplication/use-cases/admin/company/company.use-case.spec.ts`
- Modify: `src/aplication/use-cases/admin/company/company.use-case.ts`
- Modify: `src/presentation/rest/admin/company/company.controller.ts`
- Modify: `src/presentation/rest/admin/company/admin.company.module.ts`

**Interfaces:**
- Consumes: `FileUploadService.uploadGeneric(file, options): Promise<string>`.
- Produces: `uploadFile(adminId: string, data: ICreateAppVersion, apkfile?: Express.Multer.File)`.

- [ ] **Step 1: Escribir pruebas RED**

Probar que un APK usa `/comapny/Apk/`, los cuatro MIME actuales y el patrón `{nombre}-{version}.apk`; comprobar que la URL llega al repositorio y que se conserva la notificación. Probar por separado que sin APK no se llama al servicio.

- [ ] **Step 2: Verificar RED**

Run: `pnpm test -- --runInBand aplication/use-cases/admin/company/company.use-case.spec.ts`

Expected: FAIL porque `CompanyUseCase` aún no recibe `FileUploadService` ni procesa el archivo.

- [ ] **Step 3: Implementar GREEN**

Inyectar `FileUploadService`, cargar opcionalmente mediante `uploadGeneric`, asignar `data.apkUrl` y conservar persistencia/notificación. Cambiar el controller para delegar el APK. Importar `FileUploadModule` en `AdminCompanyModule`.

- [ ] **Step 4: Verificar GREEN**

Run: `pnpm test -- --runInBand aplication/use-cases/admin/company/company.use-case.spec.ts`

Expected: PASS.

### Task 3: Verificación de alcance y regresión

**Files:**
- Verify: todos los archivos TypeScript dentro de `src`.

- [ ] **Step 1: Ejecutar pruebas focalizadas juntas**

Run: `pnpm test -- --runInBand aplication/use-cases/app/user/user.use-case.spec.ts aplication/use-cases/admin/company/company.use-case.spec.ts`

Expected: PASS.

- [ ] **Step 2: Compilar**

Run: `pnpm build`

Expected: exit code 0.

- [ ] **Step 3: Ejecutar suite completa**

Run: `pnpm test -- --runInBand`

Expected: todas las pruebas pasan.

- [ ] **Step 4: Auditar llamadas especializadas restantes**

Confirmar que dentro de `src` solo quedan las cinco llamadas conocidas en `RegisterDriverController`, excluido expresamente del alcance, y las definiciones conservadas en `FileUploadService`.

No se incluyen commits porque este workspace no contiene `.git`.
