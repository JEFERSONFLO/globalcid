# Diseño: carga genérica en el registro de conductores

## Objetivo

Quitar del `RegisterDriverAccountController` la responsabilidad de subir imágenes. Las cargas de avatar, fotografías del rostro, documentos del vehículo y galería del vehículo serán coordinadas por `RegisterDriverAccountUseCase` mediante `FileUploadService.uploadGeneric`.

Los métodos especializados existentes en `FileUploadService` se conservarán sin cambios para no afectar a otros consumidores.

## Arquitectura

`RegisterDriverAccountController` conservará los interceptores multipart, los DTO y la autenticación. Cada endpoint entregará al caso de uso:

- El DTO recibido.
- El archivo temporal de Multer.
- El identificador de la cuenta autenticada.

`RegisterDriverAccountUseCase` recibirá `FileUploadService` por inyección de dependencias. Para cada operación:

1. Validará la presencia del archivo.
2. Asignará al DTO el identificador autenticado correspondiente.
3. Llamará a `uploadGeneric` con los tipos MIME, ruta remota, URL pública y generador de nombre que actualmente usa el método especializado equivalente.
4. Asignará la URL devuelta al campo correspondiente del DTO.
5. Enviará el DTO completo al repositorio.

## Operaciones

### Avatar del conductor

- Campo de identificación: `iduser`.
- Campo de URL: `avatar`.
- Ruta: `/Files/{accountId}/Driver/Avatar/`.
- Nombre: `avatar-{timestamp}{extension}`.

### Fotografías del rostro

- Campo de identificación: `driverId`.
- Campo de URL: `url`.
- Ruta: `/Files/{accountId}/Driver/DriverFace/`.
- Nombre: `{type}-face-{timestamp}{extension}`.

### Documentos del vehículo

- Campo de identificación: `driverId`.
- Campo de URL: `fileUrl`.
- Ruta: `/Files/{accountId}/Driver/Vehicles/Documents/`.
- Nombre: `{type}-document-{timestamp}{extension}`.

### Galería del vehículo

- Campo de identificación: `driverId`.
- Campo de URL: `url`.
- Ruta: `/Files/{accountId}/Driver/Vehicles/Photos`.
- Nombre: `vahicle-{timestamp}{extension}`.

Se preservará la escritura actual `vahicle` para evitar cambios de comportamiento en los nombres almacenados.

## Validación y errores

Las cuatro operaciones admitirán los mismos tipos MIME de imagen usados actualmente: JPEG, JPG, PNG, WebP, HEIC y HEIF.

La ausencia del archivo se rechazará desde el caso de uso. Los errores de tipo MIME, transferencia FTP y limpieza temporal continuarán siendo responsabilidad de `uploadGeneric`.

## Compatibilidad

- No cambian rutas HTTP.
- No cambian nombres de campos multipart.
- No cambian DTO ni respuestas del repositorio.
- No se eliminan ni modifican los métodos especializados de `FileUploadService`.
- No se modifica `RegisterDriverController` ni otros consumidores.

## Pruebas

Se agregarán pruebas unitarias del caso de uso para comprobar:

- Que cada operación llama a `uploadGeneric` con la configuración esperada.
- Que usa el ID autenticado y no confía en un ID enviado por el cliente.
- Que asigna la URL devuelta al campo correcto antes de llamar al repositorio.
- Que rechaza operaciones sin archivo.

También se ejecutarán las pruebas relacionadas y la compilación del proyecto.
