# Register Driver Account Generic Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mover las cuatro cargas de imágenes de `RegisterDriverAccountController` a `RegisterDriverAccountUseCase` y ejecutarlas mediante `FileUploadService.uploadGeneric`.

**Architecture:** El controller mantendrá únicamente las responsabilidades HTTP y pasará `file`, DTO e ID autenticado al caso de uso. El caso de uso configurará la carga genérica, incorporará la URL al DTO y persistirá el resultado mediante el repositorio.

**Tech Stack:** NestJS 11, TypeScript 6, Jest 30, Multer, SFTP.

## Global Constraints

- Conservar los endpoints y campos multipart actuales.
- Conservar sin modificaciones los métodos especializados de `FileUploadService`.
- No modificar otros controllers ni consumidores.
- Mantener las rutas, tipos MIME y patrones de nombres actuales.
- Usar siempre el ID de la cuenta autenticada para construir rutas y DTO.

---

### Task 1: Probar la coordinación de cargas en el caso de uso

**Files:**
- Create: `src/aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`
- Modify: `src/aplication/use-cases/app/auth/register-driver-account.use-case.ts`

**Interfaces:**
- Consumes: `FileUploadService.uploadGeneric(file, options): Promise<string>`.
- Produces:
  - `createProfileDriverAccount(data, file, accountId)`
  - `faceGallery(data, file, accountId)`
  - `uploadDocumentVehicle(data, file, accountId)`
  - `addGalleryPhotos(data, file, accountId)`

- [ ] **Step 1: Escribir pruebas fallidas**

Crear dobles específicos del repositorio y de `FileUploadService`. Para cada método, hacer que `uploadGeneric` devuelva una URL literal y comprobar el resultado observable entregado al repositorio: ID autenticado y URL pública en el campo correcto. Comprobar además que una llamada sin archivo rechaza con `BadRequestException`.

- [ ] **Step 2: Ejecutar las pruebas para verificar RED**

Run: `pnpm test -- --runInBand aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

Expected: FAIL porque el constructor aún no recibe `FileUploadService` y los métodos aún no aceptan ni suben el archivo.

- [ ] **Step 3: Implementar la coordinación mínima**

Inyectar `FileUploadService` y añadir una configuración compartida de MIME:

```ts
const DRIVER_IMAGE_MIMETYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
];
```

En cada operación, validar `file`, sobrescribir el ID con `accountId`, llamar a `uploadGeneric` con la misma ruta y patrón de nombre preexistentes, asignar la URL y llamar al repositorio.

- [ ] **Step 4: Ejecutar las pruebas para verificar GREEN**

Run: `pnpm test -- --runInBand aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

Expected: PASS.

### Task 2: Adelgazar el controller

**Files:**
- Modify: `src/presentation/rest/app/driver/register-driver-account.controller.ts`
- Test: `src/aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

**Interfaces:**
- Consumes: los cuatro métodos del caso de uso definidos en Task 1.
- Produces: endpoints que delegan el archivo, DTO e `account.id` sin usar directamente `FileUploadService`.

- [ ] **Step 1: Quitar la dependencia de carga del controller**

Eliminar el import, propiedad e inyección de `FileUploadService`.

- [ ] **Step 2: Delegar las cuatro operaciones**

Reemplazar la mutación y carga directa por:

```ts
return this.registerDriverUseCase.createProfileDriverAccount(data, file, account.id);
return this.registerDriverUseCase.faceGallery(data, file, account.id);
return this.registerDriverUseCase.uploadDocumentVehicle(data, file, account.id);
return this.registerDriverUseCase.addGalleryPhotos(data, file, account.id);
```

La validación de ausencia de archivo quedará en el caso de uso.

- [ ] **Step 3: Ejecutar pruebas focalizadas**

Run: `pnpm test -- --runInBand aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

Expected: PASS.

### Task 3: Verificación completa

**Files:**
- Verify: `src/aplication/use-cases/app/auth/register-driver-account.use-case.ts`
- Verify: `src/presentation/rest/app/driver/register-driver-account.controller.ts`
- Verify: `src/infrastructure/file-upload/fileUploadService.ts`

- [ ] **Step 1: Verificar tipos y compilación**

Run: `pnpm build`

Expected: exit code 0.

- [ ] **Step 2: Ejecutar la suite**

Run: `pnpm test -- --runInBand`

Expected: todas las pruebas pasan. Si existen fallos previos no relacionados, documentar exactamente cuáles son y confirmar que la prueba focalizada y la compilación sí pasan.

- [ ] **Step 3: Revisar el diff**

Confirmar que `FileUploadService` conserva sus métodos especializados y que ningún controller distinto de `RegisterDriverAccountController` cambió.

No se incluyen pasos de commit porque el directorio entregado no contiene metadatos `.git`.
