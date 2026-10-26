# Diseño de almacenamiento MinIO y migración de archivos

Fecha: 2026-09-20

## Objetivo

Migrar los archivos existentes de `globalcid-backend/uploads` a MinIO, actualizar sus referencias en PostgreSQL y hacer que las cargas futuras del backend usen almacenamiento S3 compatible. Los recursos públicos tendrán URL permanente; los documentos y rostros sensibles permanecerán privados y se entregarán mediante URLs firmadas temporales.

## Estado actual

- El backend guarda archivos localmente o mediante SFTP a través de `SftpService`.
- `FileUploadService` construye URLs fijas bajo `https://globalcid.vynacode.com/uploads`.
- Existen 39 archivos locales con un tamaño total de 9,275,831 bytes.
- PostgreSQL contiene 42 referencias internas migrables que corresponden a 36 archivos distintos.
- Tres archivos locales son variantes antiguas no referenciadas, pero también se copiarán para conservar el inventario completo.
- Dos avatares externos de Google se conservarán sin cambios.
- El valor inválido `AAAAA` de `DriverProfile.avatar` no se modificará y aparecerá en el informe final.
- MinIO se ejecuta localmente en los puertos 9000 y 9001.

## Alcance

1. Crear dos buckets MinIO con políticas distintas.
2. Incorporar un adaptador S3 al backend para cargas, eliminaciones y resolución de URLs.
3. Conservar compatibilidad de lectura con URLs HTTP antiguas durante la transición.
4. Migrar los 39 archivos locales preservando sus rutas relativas.
5. Actualizar transaccionalmente las 42 referencias internas en PostgreSQL.
6. Validar integridad, conteos, accesibilidad pública y acceso privado firmado.
7. Mantener los archivos locales después de la migración como respaldo recuperable.

No se migrarán las URLs externas de Google ni se corregirá automáticamente el valor `AAAAA`. Tampoco se eliminará el bucket existente `globalcid-uploads`.

## Arquitectura

### Buckets

- `globalcid-public`: lectura anónima habilitada. Contendrá logos, avatares, imágenes predeterminadas y fotografías de vehículos.
- `globalcid-private`: sin acceso anónimo. Contendrá rostros de conductores y documentos de vehículos.

`docker-compose.yml` y el inicializador `mc` crearán ambos buckets de forma idempotente. El bucket anterior se conservará, pero el backend dejará de utilizarlo.

### Configuración

El backend leerá las siguientes variables:

```env
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_PUBLIC_BUCKET=globalcid-public
S3_PRIVATE_BUCKET=globalcid-private
S3_PUBLIC_URL=http://localhost:9000
S3_FORCE_PATH_STYLE=true
S3_SIGNED_URL_TTL_SECONDS=900
```

`S3_PUBLIC_URL` será configurable para usar posteriormente un dominio como `https://files.globalcid.vynacode.com` sin reescribir la base de datos.

### Localizadores persistidos

PostgreSQL almacenará referencias estables con este formato:

```text
s3://globalcid-public/Files/companies/1/company/avatar/avatar_1.webp
s3://globalcid-private/Files/User/{id}/Driver/DriverFace/FRONTAL-face.png
```

La clave del objeto será la ruta relativa actual bajo `uploads`, normalizada con `/`, sin barra inicial y sin segmentos `..`. Las URLs externas que no usen el esquema `s3://` pasarán sin transformación.

### Módulo de almacenamiento

Se añadirá un módulo de infraestructura S3 basado en AWS SDK v3, compatible con MinIO mediante `forcePathStyle`.

`ObjectStorageService` tendrá responsabilidades acotadas:

- subir streams o buffers con tipo MIME;
- eliminar un objeto por bucket y clave;
- construir URLs públicas;
- generar URLs firmadas de lectura para objetos privados;
- resolver un localizador `s3://` sin modificar URLs externas;
- rechazar claves absolutas, traversal y buckets no permitidos.

`FileUploadService` conservará las validaciones MIME y la limpieza de temporales. Sus opciones indicarán explícitamente `public` o `private`; no se inferirá la sensibilidad a partir del nombre de la ruta en las cargas nuevas.

### Resolución de respuestas

Un interceptor global recorrerá las respuestas JSON y transformará únicamente cadenas con esquema `s3://`:

- bucket público: `${S3_PUBLIC_URL}/${bucket}/${key}`;
- bucket privado: URL firmada con duración predeterminada de 900 segundos;
- URL HTTP/HTTPS externa o valor ordinario: se devuelve sin cambios.

El interceptor almacenará en caché por petición cada localizador resuelto para evitar firmar repetidamente el mismo objeto. Las escrituras en PostgreSQL conservarán siempre el localizador, nunca la URL firmada.

## Clasificación de datos

### Privados

- `DriverFace.url`
- `VehicleDocument.fileUrl`
- cualquier clave bajo `Driver/DriverFace/`
- cualquier clave bajo `Driver/Vehicles/Documents/`

### Públicos

- `CompanyInfo.logoUrl`
- `CompanyPublicData.logoUrl`
- `CompanyUser.avatar`
- `StaffUser.avatar`
- `User.avatar` cuando sea un archivo interno
- `DriverProfile.avatar` cuando sea un archivo interno válido
- `VehiclePhoto.url`
- imágenes predeterminadas bajo `local/Files/default/`
- variantes locales no referenciadas

Las dos URLs de Google permanecerán externas. `AAAAA` se conservará para corrección manual posterior.

## Migrador

Se añadirá un comando TypeScript con modos `--dry-run` y `--apply`.

### Descubrimiento y mapeo

El migrador enumerará archivos bajo `uploads`, calculará SHA-256 y generará un manifiesto con:

- ruta local;
- tamaño;
- checksum;
- bucket destino;
- clave destino;
- URL antigua asociada, si existe;
- localizador nuevo;
- estado de copia y verificación.

Para URLs antiguas se aplicarán estas reglas:

- `/uploads/Files/...` se resuelve primero como `uploads/Files/...`;
- `/uploads/local/Files/default/...` se resuelve como `uploads/local/Files/default/...`;
- URLs históricas `/uploads/local/Files/{id}/...` se resolverán como `uploads/Files/{id}/...` cuando esa sea la ruta existente;
- barras dobles se normalizarán solo para localizar el archivo y construir la clave;
- una referencia sin archivo local detendrá `--apply`.

### Dry-run

`--dry-run` no escribirá en MinIO ni PostgreSQL. Debe confirmar:

- 39 archivos locales inventariados;
- 42 filas migrables;
- 36 archivos referenciados;
- tres archivos no referenciados;
- dos URLs externas omitidas;
- un valor inválido omitido;
- ninguna referencia migrable sin archivo.

### Aplicación

`--apply` seguirá este orden:

1. Verificar conectividad con PostgreSQL y ambos buckets.
2. Crear un dump nuevo de PostgreSQL en `database/backup`.
3. Ejecutar nuevamente todas las validaciones del dry-run.
4. Subir los 39 objetos con sus tipos MIME.
5. Comparar tamaño y metadatos SHA-256 de cada objeto contra el manifiesto.
6. Abrir una transacción PostgreSQL.
7. Actualizar cada fila por tabla, columna, identificador y valor antiguo exacto.
8. Confirmar que se actualizaron exactamente 42 filas.
9. Confirmar la transacción.
10. Escribir el manifiesto final y ejecutar verificaciones posteriores.

El proceso será idempotente: las claves son deterministas, una segunda copia reemplaza el mismo contenido y las filas ya convertidas a `s3://` no se vuelven a actualizar.

## Manejo de errores y recuperación

- Si falla el inventario, la conectividad, el backup, una subida o la verificación, PostgreSQL no se modifica.
- Si falla una actualización, toda la transacción se revierte.
- Los objetos subidos antes de un fallo pueden permanecer en MinIO y se reutilizarán en el siguiente intento.
- Los archivos locales no se eliminan automáticamente.
- El dump previo permite restaurar PostgreSQL si una validación posterior descubre un problema.
- El manifiesto permite auditar y revertir cada localizador a su URL anterior.

## Seguridad

- El bucket privado no tendrá política anónima.
- Las URLs privadas expirarán después de 900 segundos.
- Las credenciales S3 provendrán del entorno y no se incluirán en el código ni en los manifiestos.
- Las claves se normalizarán y validarán contra traversal.
- La salida del migrador no imprimirá secretos ni URLs firmadas completas.
- El backend admitirá únicamente los dos buckets configurados.

## Pruebas

### Unitarias

- clasificación explícita entre público y privado;
- normalización y rechazo de claves peligrosas;
- creación de localizadores;
- resolución de URL pública;
- generación de URL privada firmada;
- conservación de URLs externas y valores ordinarios;
- limpieza del archivo temporal en éxito y error;
- caché por petición del interceptor.

### Migración

- dry-run con los conteos esperados;
- resolución de las tres variantes de ruta histórica;
- detección de archivos ausentes;
- idempotencia;
- rollback ante diferencia de filas;
- preservación de Google y `AAAAA`.

### Integración

- carga y lectura pública desde `globalcid-public`;
- rechazo de lectura anónima desde `globalcid-private`;
- lectura privada mediante URL firmada;
- persistencia de `s3://` y respuesta HTTP resuelta;
- comparación final de 39 objetos, 9,275,831 bytes y 42 referencias migradas.

## Despliegue

1. Crear los buckets y aplicar sus políticas.
2. Configurar las variables S3 del backend.
3. Desplegar el soporte de localizadores y resolución compatible con URLs antiguas.
4. Ejecutar el migrador en `--dry-run`.
5. Revisar el manifiesto preliminar.
6. Ejecutar `--apply` con backup automático.
7. Verificar objetos, referencias y endpoints.
8. Mantener `uploads` como respaldo hasta una revisión manual posterior.

## Criterios de aceptación

- PostgreSQL y MinIO permanecen saludables.
- Los 39 archivos existen en el bucket correcto y conservan tamaño y checksum.
- Las 42 referencias internas contienen localizadores `s3://` correctos.
- Las dos URLs de Google no cambian.
- `AAAAA` no cambia y figura en el informe.
- Logos, avatares y fotos de vehículos son accesibles públicamente.
- Rostros y documentos no son accesibles anónimamente y funcionan con URLs firmadas.
- Las cargas nuevas se almacenan en MinIO.
- El backend sigue aceptando y devolviendo correctamente URLs antiguas durante la transición.
- Existe un dump previo y un manifiesto suficiente para auditar o revertir la migración.
