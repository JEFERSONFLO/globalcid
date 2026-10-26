# Register Driver Account Storage Consistency Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hacer que el registro autenticado de conductores guarde datos e imágenes de forma consistente bajo `uploads/Files/User/{accountId}/Driver`, sin confiar en identificadores del cliente ni dejar estados parciales evitables.

**Architecture:** El controller conserva solamente transporte HTTP y autenticación. El caso de uso coordina carga, persistencia y compensación; `FileUploadService` normaliza nombres y limpieza; `SftpService` selecciona almacenamiento local o remoto con semántica correcta; el repositorio agrupa el alta inicial en una transacción Prisma sin cambiar el esquema.

**Tech Stack:** NestJS 11, TypeScript 6, Jest 30, Multer, Prisma 7, PostgreSQL, almacenamiento local/SFTP.

## Global Constraints

- No usar Git ni GitHub.
- No modificar `prisma/schema.prisma`, migraciones ni modelos generados.
- No cambiar las rutas HTTP ni los nombres multipart existentes.
- No eliminar archivos existentes del proyecto.
- Antes de modificar código, crear una copia local fechada de cada archivo existente afectado.
- Registrar archivos modificados y creados en un manifiesto de restauración.
- En desarrollo, `SFTP_ENABLED=false` usa almacenamiento local.
- Las imágenes deben quedar bajo `uploads/Files/User/{accountId}/Driver/...` y exponerse desde `https://globalcid.vynacode.com/uploads/Files/User/{accountId}/Driver/...`.

---

### Task 1: Crear el punto de restauración local

**Files:**
- Create: `backup/code-snapshots/2026-08-02-register-driver-account-implementation/manifest.md`
- Back up: `src/infrastructure/Ftp/ftp.service.ts`
- Back up: `src/infrastructure/file-upload/fileUploadService.ts`
- Back up: `src/aplication/use-cases/app/auth/register-driver-account.use-case.ts`
- Back up: `src/aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`
- Back up: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts`
- Back up: `src/aplication/dtos/app/driver/no-account/register-driver.dto.ts`
- Back up: `src/presentation/rest/app/driver/register-driver-account.controller.ts`

**Interfaces:**
- Consumes: archivos originales antes de cualquier edición.
- Produces: snapshot inmutable y manifiesto de restauración sin Git.

- [ ] **Step 1: Crear el snapshot preservando rutas relativas**

Crear un directorio con timestamp y copiar los siete archivos existentes. El manifiesto debe enumerar los archivos respaldados y estos archivos nuevos previstos:

```text
src/infrastructure/Ftp/ftp.service.spec.ts
src/infrastructure/file-upload/fileUploadService.spec.ts
src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts
src/presentation/rest/app/driver/register-driver-account.controller.spec.ts
```

- [ ] **Step 2: Verificar el snapshot**

Comparar tamaño y hash SHA-256 de cada original con su copia. Todos los pares deben coincidir antes de continuar.

- [ ] **Step 3: Registrar restauración**

El manifiesto debe indicar que restaurar significa copiar los respaldos sobre sus rutas originales y eliminar solamente los cuatro archivos nuevos enumerados. No ejecutar la restauración durante la implementación.

### Task 2: Corregir selección y confinamiento del almacenamiento local

**Files:**
- Create: `src/infrastructure/Ftp/ftp.service.spec.ts`
- Modify: `src/infrastructure/Ftp/ftp.service.ts`

**Interfaces:**
- Consumes: `ConfigService.get('SFTP_ENABLED')`, stream, `remoteDir`, `filename`.
- Produces: `uploadFile(stream, remoteDir, filename)` que usa local con `false`, SFTP con `true` y nunca escribe fuera de `uploads`.

- [ ] **Step 1: Escribir pruebas RED para la bandera**

Crear pruebas que instancien `SftpService` con un `ConfigService` falso y espíen los métodos internos mediante un subtipo de prueba. Verificar:

```ts
expect(storageUsedWithFalse).toBe('local');
expect(storageUsedWithTrue).toBe('sftp');
```

La prueba de `false` debe fallar con el comportamiento actual porque `isSftpEnabled()` está invertido.

- [ ] **Step 2: Ejecutar RED**

Run: `pnpm test -- --runInBand infrastructure/Ftp/ftp.service.spec.ts`

Expected: FAIL indicando que `SFTP_ENABLED=false` intentó la rama SFTP.

- [ ] **Step 3: Implementar semántica mínima**

Cambiar la decisión a:

```ts
private isSftpEnabled(): boolean {
  return this.config.get<string>('SFTP_ENABLED') === 'true';
}
```

Cuando SFTP esté habilitado, propagar el error en vez de cambiar silenciosamente a almacenamiento local.

- [ ] **Step 4: Escribir prueba RED para escape de ruta**

Usar un directorio como `../../outside` y comprobar que `uploadFile` rechaza con `BadRequestException`, sin crear el destino.

- [ ] **Step 5: Implementar confinamiento mínimo**

Normalizar `remoteDir` eliminando separadores iniciales, resolverlo contra `path.resolve(process.cwd(), 'uploads')` y comprobar que el resultado permanece dentro del directorio base:

```ts
const relativeDir = remoteDir.replace(/^[/\\]+/, '');
const targetDir = path.resolve(baseDir, relativeDir);
const relativeTarget = path.relative(baseDir, targetDir);
if (relativeTarget.startsWith('..') || path.isAbsolute(relativeTarget)) {
  throw new BadRequestException('Ruta de almacenamiento inválida');
}
```

Validar también que `filename === path.basename(filename)`.

- [ ] **Step 6: Ejecutar GREEN**

Run: `pnpm test -- --runInBand infrastructure/Ftp/ftp.service.spec.ts`

Expected: PASS.

### Task 3: Hacer segura y compensable la carga de imágenes

**Files:**
- Create: `src/infrastructure/file-upload/fileUploadService.spec.ts`
- Modify: `src/infrastructure/file-upload/fileUploadService.ts`

**Interfaces:**
- Consumes: archivo temporal Multer y opciones de carga.
- Produces: `uploadGeneric(file, options): Promise<string>` y `removeUploadedFile(remotePath, publicUrl): Promise<void>`.

- [ ] **Step 1: Escribir prueba RED de normalización de extensión**

Probar que un archivo con `mimetype: 'image/png'` y `originalname: 'avatar.html'` no se guarda como `.html`. El nombre generado debe terminar en `.png` o la operación debe rechazarse con `BadRequestException`; se elegirá normalización determinista por MIME.

- [ ] **Step 2: Ejecutar RED**

Run: `pnpm test -- --runInBand infrastructure/file-upload/fileUploadService.spec.ts`

Expected: FAIL porque el código actual confía en `path.extname(originalname)`.

- [ ] **Step 3: Implementar nombres coherentes por MIME**

Crear un mapa cerrado:

```ts
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heic': '.heic',
  'image/heif': '.heif',
};
```

Exponer una utilidad del servicio para que los generadores reciban una extensión validada, sin aceptar extensiones arbitrarias.

- [ ] **Step 4: Escribir prueba RED de limpieza única del temporal**

Simular carga exitosa y fallida y verificar que `fs.promises.unlink(file.path)` se intenta exactamente una vez en cada caso. El test actual debe detectar el doble borrado síncrono/asíncrono.

- [ ] **Step 5: Implementar limpieza única**

Eliminar el borrado síncrono y conservar un único `await fs.promises.unlink(tempPath)` en `finally`, ignorando solamente `ENOENT` y `EPERM`.

- [ ] **Step 6: Escribir prueba RED de compensación**

Probar `removeUploadedFile('/Files/User/account-1/Driver/Avatar/', publicUrl)` y verificar que delega la eliminación del archivo exacto dentro del mismo almacenamiento seleccionado.

- [ ] **Step 7: Implementar eliminación compensatoria**

Añadir a `SftpService` una operación confinada `deleteFile(remoteDir, filename)` y hacer que `FileUploadService.removeUploadedFile` extraiga únicamente `path.posix.basename(new URL(publicUrl).pathname)`.

- [ ] **Step 8: Ejecutar GREEN**

Run: `pnpm test -- --runInBand infrastructure/file-upload/fileUploadService.spec.ts infrastructure/Ftp/ftp.service.spec.ts`

Expected: PASS.

### Task 4: Corregir rutas de conductor y compensación en el caso de uso

**Files:**
- Modify: `src/aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`
- Modify: `src/aplication/use-cases/app/auth/register-driver-account.use-case.ts`

**Interfaces:**
- Consumes: DTO, archivo y `accountId` autenticado.
- Produces: rutas `/Files/User/{accountId}/Driver/...`, URLs públicas equivalentes y rollback del archivo si el repositorio falla.

- [ ] **Step 1: Cambiar las expectativas a las rutas nuevas y ejecutar RED**

Las cuatro operaciones deben esperar:

```ts
'/Files/User/account-123/Driver/Avatar/'
'https://globalcid.vynacode.com/uploads/Files/User/account-123/Driver/Avatar'
'/Files/User/account-123/Driver/DriverFace/'
'/Files/User/account-123/Driver/Vehicles/Documents/'
'/Files/User/account-123/Driver/Vehicles/Photos/'
```

Run: `pnpm test -- --runInBand aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

Expected: FAIL mostrando las rutas antiguas sin `/User/`.

- [ ] **Step 2: Implementar una factoría de rutas cerrada**

Definir rutas únicamente a partir de `accountId` autenticado y rechazar IDs que no cumplan el formato UUID aceptado por la aplicación antes de interpolarlos en una ruta.

- [ ] **Step 3: Ejecutar GREEN de rutas**

Run: `pnpm test -- --runInBand aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

Expected: PASS para las cuatro rutas nuevas.

- [ ] **Step 4: Escribir prueba RED de compensación**

Hacer que `createProfileDriverAccount` del repositorio rechace después de una carga exitosa y comprobar:

```ts
expect(fileUploadService.removeUploadedFile).toHaveBeenCalledWith(
  '/Files/User/account-123/Driver/Avatar/',
  uploadedUrl,
);
```

Repetir la conducta compartida para rostro, documento y galería mediante casos parametrizados.

- [ ] **Step 5: Implementar compensación mínima**

Encapsular carga y persistencia para que, si falla el repositorio, se intente eliminar el archivo final y se vuelva a lanzar el error original. Un fallo de limpieza no debe ocultar la causa de persistencia.

- [ ] **Step 6: Ejecutar GREEN**

Run: `pnpm test -- --runInBand aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts`

Expected: PASS.

### Task 5: Hacer atómica la creación inicial del conductor

**Files:**
- Create: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`
- Modify: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts`
- Modify: `src/aplication/dtos/app/driver/no-account/register-driver.dto.ts`

**Interfaces:**
- Consumes: `RegisterDriverDtoAccount` con `iduser`, `alias` y `avatar` ya confiables.
- Produces: usuario marcado como conductor, perfil y score creados en una única transacción.

- [ ] **Step 1: Escribir prueba RED de DTO**

Validar con `class-validator` que alias ausente, vacío o no string produce errores y que un alias no vacío es aceptado.

- [ ] **Step 2: Ejecutar RED del DTO**

Run: `pnpm test -- --runInBand infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`

Expected: FAIL porque `alias` es opcional y carece de `@IsString()`.

- [ ] **Step 3: Corregir contrato del alias**

Declarar:

```ts
@IsString()
@IsNotEmpty()
alias!: string;
```

- [ ] **Step 4: Escribir prueba RED de transacción**

Mockear el cliente Prisma en el límite del módulo y verificar que `createProfileDriverAccount` utiliza `$transaction`. Simular un fallo al crear `driverScore` y comprobar que el callback transaccional rechaza antes de devolver éxito.

- [ ] **Step 5: Implementar la transacción mínima**

Dentro de `prisma.$transaction(async (tx) => ...)`:

1. Buscar usuario y cuenta activa.
2. Verificar `is_driver` y perfil preexistente antes de escribir.
3. Actualizar `is_driver`.
4. Crear `driverProfile`.
5. Crear `driverScore` usando `tx.driverScore.create`.

No llamar a `PrismaScoreRepository` desde esta transacción, porque usa el cliente global y rompería la atomicidad.

- [ ] **Step 6: Añadir prueba RED de concurrencia lógica**

Verificar que la comprobación de perfil existente sucede antes de `user.update`, evitando cambiar `is_driver` para un usuario cuyo perfil ya existe.

- [ ] **Step 7: Ejecutar GREEN**

Run: `pnpm test -- --runInBand infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`

Expected: PASS.

### Task 6: Rechazar pasos sin perfil o vehículo y conservar propiedad autenticada

**Files:**
- Modify: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`
- Modify: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts`

**Interfaces:**
- Consumes: IDs de cuenta ya sobrescritos por el controller/caso de uso.
- Produces: excepciones de negocio antes de cualquier creación con ID vacío.

- [ ] **Step 1: Escribir pruebas RED de precondiciones**

Cubrir `faceGallery`, `createVehicle`, `uploadDocumentVehicle`, `addGalleryPhotos`, `registerSeatsVehicle`, `registerSeatsVehicleV2` y `registerRoutesDriver`. Cuando falte perfil o vehículo, cada método debe lanzar `BadRequestException` y no llamar a `create`, `createMany` ni `update` con `''`.

- [ ] **Step 2: Ejecutar RED**

Run: `pnpm test -- --runInBand infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`

Expected: FAIL en los métodos que actualmente usan `?.id || ''` o aserción no nula.

- [ ] **Step 3: Implementar helpers privados de precondición**

Crear helpers internos que devuelvan IDs concretos o lancen mensajes estables:

```ts
private requireDriverProfileId(user: UserWithDriver): string
private requireVehicleId(user: UserWithDriver): string
```

Usar esos valores en todas las escrituras y actualizaciones de paso.

- [ ] **Step 4: Verificar propiedad**

Añadir expectativas que demuestren que `vehicleId` del DTO no decide el vehículo: la consulta debe derivarlo del perfil perteneciente a `account_id` autenticado.

- [ ] **Step 5: Ejecutar GREEN**

Run: `pnpm test -- --runInBand infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`

Expected: PASS.

### Task 7: Verificar el contrato HTTP del controller

**Files:**
- Create: `src/presentation/rest/app/driver/register-driver-account.controller.spec.ts`
- Modify only if a test proves it necessary: `src/presentation/rest/app/driver/register-driver-account.controller.ts`

**Interfaces:**
- Consumes: DTO, archivo y `CurrentAccount` autenticada.
- Produces: delegación al caso de uso con `account.id` y campos multipart compatibles.

- [ ] **Step 1: Escribir pruebas de contrato**

Verificar mediante metadatos y llamadas directas que:

- Todos los endpoints usan `JwtGuard`.
- Los campos son exactamente `avatarUrl`, `faceurl`, `documenturl`, `phofile`.
- `createVehicle`, asientos y rutas sobrescriben `driverId` con `account.id`.
- Los cuatro endpoints de archivo pasan `(data, file, account.id)` al caso de uso.

- [ ] **Step 2: Ejecutar pruebas**

Run: `pnpm test -- --runInBand presentation/rest/app/driver/register-driver-account.controller.spec.ts`

Expected: PASS si el controller ya conserva correctamente el contrato. Si una expectativa funcional falla, hacer el cambio mínimo y volver a ejecutar hasta PASS.

- [ ] **Step 3: Limpiar variables inútiles si lo exige ESLint**

Eliminar asignaciones como `const dataID = ...` conservando la mutación explícita o, preferiblemente, delegando un objeto nuevo con `driverId: account.id` para no mutar el DTO recibido.

### Task 8: Verificación integral y comprobación del respaldo

**Files:**
- Verify: todos los archivos anteriores.
- Update: `backup/code-snapshots/2026-08-02-register-driver-account-implementation/manifest.md`

**Interfaces:**
- Consumes: implementación completa.
- Produces: evidencia reproducible de compilación, pruebas y restaurabilidad.

- [ ] **Step 1: Ejecutar pruebas focalizadas**

Run:

```text
pnpm test -- --runInBand infrastructure/Ftp/ftp.service.spec.ts infrastructure/file-upload/fileUploadService.spec.ts aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts presentation/rest/app/driver/register-driver-account.controller.spec.ts
```

Expected: todas PASS.

- [ ] **Step 2: Compilar sin escribir dist**

Run: `pnpm exec tsc -p tsconfig.build.json --noEmit --incremental false --pretty false`

Expected: exit code 0.

- [ ] **Step 3: Ejecutar suite completa**

Run: `pnpm test -- --runInBand --no-cache`

Expected: todas las suites PASS.

- [ ] **Step 4: Ejecutar ESLint solo sobre archivos afectados**

Run:

```text
pnpm exec eslint src/infrastructure/Ftp/ftp.service.ts src/infrastructure/Ftp/ftp.service.spec.ts src/infrastructure/file-upload/fileUploadService.ts src/infrastructure/file-upload/fileUploadService.spec.ts src/aplication/use-cases/app/auth/register-driver-account.use-case.ts src/aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts src/aplication/dtos/app/driver/no-account/register-driver.dto.ts src/presentation/rest/app/driver/register-driver-account.controller.ts src/presentation/rest/app/driver/register-driver-account.controller.spec.ts --no-fix
```

Expected: 0 errores nuevos en archivos afectados. No usar el script `pnpm lint` porque contiene `--fix`.

- [ ] **Step 5: Verificar correspondencia ruta/URL sin persistir datos**

En una prueba con directorio temporal controlado, cargar un archivo PNG y confirmar simultáneamente:

```text
uploads/Files/User/account-123/Driver/Avatar/<nombre>.png
https://globalcid.vynacode.com/uploads/Files/User/account-123/Driver/Avatar/<nombre>.png
```

La prueba debe limpiar exclusivamente su fixture temporal.

- [ ] **Step 6: Finalizar manifiesto**

Registrar archivos realmente modificados/creados, hashes del snapshot original y comandos de restauración. Confirmar que no se modificó ningún archivo Prisma de esquema, migración o generación.
