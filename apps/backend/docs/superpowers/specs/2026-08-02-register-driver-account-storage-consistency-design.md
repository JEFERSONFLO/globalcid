# Diseño: registro seguro de conductor y almacenamiento local consistente

## Objetivo

Corregir el flujo autenticado de registro de conductor para que el perfil, las imágenes, el vehículo, sus documentos, asientos, galería y rutas se almacenen usando siempre la cuenta autenticada y sin dejar estados parciales evitables.

El almacenamiento continuará siendo local durante el desarrollo. El dominio público `https://globalcid.vynacode.com` seguirá exponiendo el proyecto mediante el túnel existente.

## Restricciones

- No usar Git ni GitHub.
- No modificar `prisma/schema.prisma`, migraciones ni modelos generados.
- No cambiar las rutas HTTP ni los nombres multipart existentes.
- No eliminar archivos del proyecto.
- Antes de modificar código, crear una copia de seguridad local fechada de cada archivo existente afectado.
- Registrar en un manifiesto todos los archivos creados para que una restauración pueda eliminarlos.

## Respaldo y restauración

Antes de implementar se creará un directorio bajo `backup/code-snapshots/<timestamp>-register-driver-account/`.

El respaldo contendrá:

- La copia de cada archivo existente que vaya a modificarse, conservando su ruta relativa.
- Un manifiesto con archivos modificados y archivos nuevos.
- Instrucciones locales de restauración sin depender de Git.

No se sobrescribirá ningún respaldo anterior. La restauración consistirá en copiar de vuelta los archivos respaldados y eliminar únicamente los archivos nuevos enumerados en el manifiesto.

## Rutas de almacenamiento

Para desarrollo local, `SFTP_ENABLED=false` significará almacenamiento local.

Las rutas tendrán esta correspondencia:

| Recurso | Directorio local | URL pública |
| --- | --- | --- |
| Avatar | `uploads/Files/User/{accountId}/Driver/Avatar/` | `https://globalcid.vynacode.com/uploads/Files/User/{accountId}/Driver/Avatar/{file}` |
| Rostro | `uploads/Files/User/{accountId}/Driver/DriverFace/` | `https://globalcid.vynacode.com/uploads/Files/User/{accountId}/Driver/DriverFace/{file}` |
| Documento | `uploads/Files/User/{accountId}/Driver/Vehicles/Documents/` | `https://globalcid.vynacode.com/uploads/Files/User/{accountId}/Driver/Vehicles/Documents/{file}` |
| Vehículo | `uploads/Files/User/{accountId}/Driver/Vehicles/Photos/` | `https://globalcid.vynacode.com/uploads/Files/User/{accountId}/Driver/Vehicles/Photos/{file}` |

`Files/User` será el espacio de nombres de las cuentas de usuario: cada cuenta tendrá su propio directorio `Files/User/{accountId}`. `setupStaticAssets` continuará publicando `uploads/Files` bajo `/uploads/Files`.

## Arquitectura

### Controlador

`RegisterDriverAccountController` conservará exclusivamente responsabilidades HTTP:

- Autenticación mediante `JwtGuard`.
- Recepción de DTO y archivo multipart.
- Lectura de `account.id` desde la sesión autenticada.
- Delegación al caso de uso.

Se conservarán los campos multipart actuales: `avatarUrl`, `faceurl`, `documenturl` y `phofile`.

### Caso de uso

`RegisterDriverAccountUseCase` coordinará:

1. Validación de presencia y tipo permitido del archivo.
2. Uso obligatorio del ID autenticado, ignorando IDs enviados por el cliente.
3. Construcción centralizada de directorio y URL.
4. Carga del archivo.
5. Persistencia mediante el repositorio.
6. Eliminación compensatoria del archivo final si la persistencia falla.

La extensión almacenada será coherente con un tipo de imagen permitido. No se confiará ciegamente en una extensión arbitraria del nombre original.

### Almacenamiento

`SftpService` interpretará `SFTP_ENABLED=true` como SFTP y `false` como almacenamiento local. En modo local resolverá el destino siempre dentro de `uploads`, evitando que una ruta absoluta o traversal pueda escapar de ese directorio.

`FileUploadService` devolverá información suficiente para conocer la URL pública y poder eliminar de forma compensatoria el archivo final cuando sea necesario. La limpieza del temporal de Multer seguirá ejecutándose tanto en éxito como en error, sin realizar dos intentos redundantes de borrado.

### Persistencia

La creación inicial del conductor agrupará en una transacción las escrituras de estado del usuario, perfil y score. Esto no requiere cambios en el esquema Prisma.

Antes de operaciones posteriores se comprobará explícitamente que existen el perfil y el vehículo correspondientes. Si falta alguno, se devolverá una excepción de negocio clara en lugar de enviar un identificador vacío a Prisma.

Las consultas y escrituras usarán siempre relaciones derivadas de la cuenta autenticada. No se confiará en `driverId` ni `vehicleId` enviados por el cliente para determinar propiedad.

## Manejo de errores

- Archivo ausente o inválido: `400 Bad Request` y limpieza del temporal si existe.
- Cuenta inactiva o usuario inexistente: `400 Bad Request` sin cambiar estado.
- Perfil o vehículo inexistente: `400 Bad Request` con mensaje específico.
- Falla de persistencia después de subir: se intentará eliminar el archivo final y se conservará el error original.
- Falla de SFTP cuando esté habilitado: no se cambiará silenciosamente a local, porque produciría URLs y despliegues inconsistentes.

## Pruebas

La implementación seguirá TDD y cubrirá:

- Correspondencia exacta entre ruta local y URL pública para los cuatro tipos de imagen.
- Semántica correcta de `SFTP_ENABLED`.
- Protección contra rutas que escapen de `uploads`.
- Uso del ID autenticado en todos los endpoints.
- Rechazo de archivo ausente o tipo/extensión inválidos.
- Limpieza del temporal y compensación del archivo final ante error del repositorio.
- Transacción del alta inicial y ausencia de estado parcial ante fallo.
- Errores claros cuando no existen perfil o vehículo.
- Compatibilidad de rutas HTTP y nombres multipart.
- Compilación TypeScript y suite Jest completa.

## Criterio de aceptación

El flujo se considerará correcto cuando las pruebas demuestren que cada imagen queda en el directorio local correspondiente, su URL apunta al mismo recurso expuesto por `/uploads/Files`, las escrituras iniciales son atómicas y ningún identificador proporcionado por el cliente puede cambiar la propiedad de los datos.
