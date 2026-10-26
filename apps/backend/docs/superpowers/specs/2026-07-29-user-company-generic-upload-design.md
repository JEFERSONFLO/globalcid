# Diseño: cargas genéricas desde UserUseCase y CompanyUseCase

## Objetivo

Mover las cargas restantes autorizadas desde los controllers hacia sus casos de uso y utilizar directamente `FileUploadService.uploadGeneric`.

El alcance se limita a:

- Avatar opcional de `UserController`.
- APK opcional de `CompanyController`.

`RegisterDriverController` queda expresamente fuera del alcance y no será modificado.

## UserUseCase

`UserController.updateMe` conservará el interceptor multipart y pasará `account.id`, el DTO y el archivo opcional a `UserUseCase.updateMe`.

`UserUseCase` recibirá `FileUploadService` por inyección. Cuando exista un avatar:

1. Llamará a `uploadGeneric`.
2. Permitirá JPEG, JPG, PNG, WebP, HEIC y HEIF.
3. Usará `/Files/{accountId}/Avatar` como ruta remota.
4. Usará `https://globalcid.vynacode.com/uploads/Files/{accountId}/Avatar` como URL base.
5. Generará `avatar-{timestamp}{extension}`.
6. Asignará la URL devuelta a `data.avatar`.

Si no existe archivo, actualizará los demás datos sin intentar una carga.

## CompanyUseCase

`CompanyController.uploadFile` conservará el interceptor multipart y pasará `admin.id`, el DTO y el APK opcional a `CompanyUseCase.uploadFile`.

`CompanyUseCase` recibirá `FileUploadService` por inyección. Cuando exista un APK:

1. Llamará a `uploadGeneric`.
2. Permitirá `application/vnd.android.package-archive`, `application/octet-stream`, `application/x-java-archive` y `application/zip`.
3. Usará `/comapny/Apk/` como ruta remota.
4. Usará `https://globalcid.vynacode.com/uploads/comapny/Apk/` como URL base.
5. Generará el nombre con `apkFileName` sin una extensión `.apk` final duplicada, seguido por `-{version}.apk`; si no existe nombre personalizado, usará el nombre original.
6. Asignará la URL devuelta a `data.apkUrl`.

Después persistirá la versión y conservará el envío actual de la notificación Firebase. Si no existe archivo, persistirá los datos sin intentar una carga.

Se conservará la ruta existente `comapny` para evitar cambios en URLs públicas.

## Módulos

`AdminCompanyModule` importará `FileUploadModule`, que exporta `FileUploadService` y encapsula su dependencia de `SftpService`.

`AppUserModule` ya registra `FileUploadService` y `SftpService`, por lo que no necesita cambios funcionales para resolver la nueva dependencia del caso de uso.

## Compatibilidad

- No cambian endpoints ni campos multipart.
- No cambian DTO ni respuestas.
- No se eliminan ni modifican los métodos especializados de `FileUploadService`.
- No se modifica `RegisterDriverController`.
- Solo se revisan y modifican archivos dentro de `src`, salvo la documentación de Superpowers.

## Pruebas

Se agregarán pruebas unitarias que demuestren:

- El avatar se carga con la configuración esperada y la URL llega al repositorio.
- Una actualización de usuario sin avatar no realiza una carga.
- El APK se carga con la configuración esperada y la URL llega al repositorio.
- Una actualización de aplicación sin APK no realiza una carga.
- La persistencia y notificación existentes continúan ejecutándose.

Finalmente se ejecutarán la suite completa y la compilación.
