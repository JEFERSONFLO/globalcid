# Diseño: integración móvil del registro completo de conductor

## Objetivo

Adaptar el flujo móvil ubicado en `C:\app\features\Driver\regiset-coount` al contrato autenticado actual del backend y comprobar el recorrido completo registrando como conductor una cuenta de prueba que actualmente solo tiene datos generales de usuario.

La verificación utilizará datos, documentos e imágenes ficticias. Las credenciales no se almacenarán en archivos, documentación, logs ni código.

## Restricciones

- No usar Git ni GitHub.
- No usar subagentes.
- No modificar el esquema Prisma, migraciones ni archivos generados.
- No eliminar archivos existentes salvo autorización nueva y explícita.
- Crear un snapshot local con hashes antes de modificar cualquier archivo de `C:\app`.
- Registrar en un manifiesto los archivos modificados y creados.
- No cambiar el diseño visual salvo cuando sea necesario para corregir el flujo funcional.
- No modificar módulos ajenos al registro de conductor, aunque la auditoría encuentre errores en ellos.
- No corregir los errores TypeScript existentes en `features/mod/Config/Verification/VerificationScreen.tsx`.
- No modificar `features/Driver/Register`, porque ese árbol corresponde al alta inicial de usuarios nuevos.
- El flujo activo y único dentro del alcance móvil es `features/Driver/regiset-coount` y su entrada Expo `app/register/driver-account/registerAccountDriver.tsx`.

## Respaldo

Antes de implementar se creará un snapshot fuera de los directorios compilados por Expo. Contendrá una copia con sufijo `.bak` de cada archivo existente afectado, su hash SHA-256 y un manifiesto de restauración.

Los archivos nuevos se enumerarán en el manifiesto para que una restauración pueda retirarlos de manera selectiva. Ningún respaldo anterior será sobrescrito.

## Contrato HTTP móvil

Todos los pasos usarán la instancia compartida `api` con la única URL base `https://globalcid.vynacode.com` y enviarán el token Bearer almacenado. Se eliminará del flujo activo cualquier URL fija privada como `192.168.144.1:3002`; no existirá fallback hacia una IP local.

| Paso | Endpoint | Tipo | Campo de archivo |
| --- | --- | --- | --- |
| Posición | `/register-driver-account-guard/step/postion` | POST | — |
| Perfil | `/register-driver-account-guard/create/profile/driver/account` | multipart | `avatarUrl` |
| Rostro | `/register-driver-account-guard/photos/face/user` | multipart | `faceurl` |
| Vehículo | `/register-driver-account-guard/create/vehicle` | JSON | — |
| Asientos V2 | `/register-driver-account-guard/seat/v2/vehicles` | JSON | — |
| Documentos | `/register-driver-account-guard/upload/document/vehicle` | multipart | `documenturl` |
| Fotos | `/register-driver-account-guard/addGalleryPhotos` | multipart | `phofile` |
| Rutas | `/register-driver-account-guard/Routes` | JSON | — |

La aplicación no usará `driverId` ni `vehicleId` suministrados por formularios para decidir propiedad. El backend deriva la propiedad de la cuenta autenticada. Los DTO pueden conservar campos opcionales por compatibilidad, pero los servicios no dependerán de ellos.

## Arquitectura móvil

### Cliente compartido

La instancia `api` seguirá siendo la única fuente de `baseURL` y autenticación. Su `baseURL` efectiva para este flujo será `https://globalcid.vynacode.com`. Los servicios evitarán duplicar lectura de token cuando el interceptor ya pueda añadirlo, pero continuarán rechazando llamadas sin sesión de manera explícita.

### Servicios del registro

Los servicios de perfil, rostro, vehículo, asientos, documentos, fotos y rutas conservarán una responsabilidad uniforme:

1. Validar que exista sesión.
2. Construir el body o `FormData` con nombres exactos.
3. Llamar al endpoint protegido mediante `api`.
4. Devolver `response.data` con un tipo definido.
5. Convertir errores Axios en un error de dominio que conserve el mensaje del backend.

El servicio antiguo de galería con IP fija dejará de ser utilizado por el flujo de conductor.

No se reorganizarán otros módulos ni se eliminarán duplicados históricos fuera de `regiset-coount` durante esta tarea.

### Pantallas y hooks

Los hooks mantendrán estados de carga y error, pero no ocultarán excepciones. Las pantallas impedirán enviar un paso cuando falten los campos requeridos. La pantalla del perfil continuará enviando `alias` y `avatarUrl`.

La posición devuelta por el backend será la fuente para reanudar el proceso. Al finalizar rutas, una consulta nueva deberá devolver `COMPLETED`.

Los identificadores `driverId` y `vehicleId` mantenidos solamente en memoria se retirarán de las dependencias funcionales de las pantallas. Cada operación protegida derivará propiedad desde el JWT en el backend.

### Coordinación de pasos con múltiples archivos

Rostro, documentos y galería son grupos de múltiples archivos. Un cierre de la aplicación no debe permitir que el flujo omita elementos pendientes. La solución se limitará a los componentes de registro móvil y, si resulta imprescindible, a `RegisterDriverAccountController`, `RegisterDriverAccountUseCase` y `PrismaRegisterDriverAccountRepository` del backend.

No se cambiarán modelos Prisma. Las pruebas definirán explícitamente cuándo cada grupo puede avanzar al siguiente paso.

## Datos ficticios de verificación

La cuenta de prueba recibirá:

- Alias sintético único derivado del timestamp.
- Vehículo ficticio Toyota Hiace, año 2024, placa sintética única.
- Configuración de asientos compatible con un layout disponible.
- Documentos ficticios con tipos válidos, números únicos y fechas válidas.
- Imágenes PNG/JPEG generadas o tomadas de fixtures locales no sensibles.
- Rutas válidas obtenidas del catálogo actual del backend.

Antes de ejecutar el alta se consultará `step/postion`. Cada respuesta se validará antes de continuar para evitar duplicar pasos si la cuenta ya avanzó parcialmente.

## Prueba completa

La validación se hará en tres capas:

1. **Pruebas estáticas:** TypeScript y lint focalizado de los archivos afectados.
2. **Prueba HTTP reproducible:** login, perfil, rostro, vehículo, asientos, documentos, fotos, rutas y comprobación final de `COMPLETED`.
3. **Emulador:** smoke test de inicio de sesión, apertura del flujo y lectura del estado final, utilizando el dispositivo que ya está ejecutando la aplicación cuando sea accesible.

La prueba HTTP modificará deliberadamente la cuenta de prueba y creará archivos locales bajo `uploads/Files/User/{accountId}/Driver`. Esta escritura está autorizada únicamente para la cuenta y datos ficticios indicados.

## Manejo de errores

- Una falla de login detendrá toda la prueba sin modificar el perfil.
- Una respuesta de paso ya completado hará que el ejecutor continúe desde el siguiente paso seguro.
- Una falla de multipart mostrará el mensaje real del backend y verificará nombre, MIME y URI del archivo.
- No se repetirán automáticamente escrituras no idempotentes como vehículo o documentos sin consultar primero el estado.
- Si el emulador no es controlable desde el entorno, la prueba HTTP y TypeScript se completarán y se informará esa limitación por separado.

## Criterios de aceptación

- La única URL base activa del flujo es `https://globalcid.vynacode.com`; no quedan IP privadas ni fallbacks alternativos.
- Todos los campos multipart coinciden con el controller.
- El token se adjunta en cada endpoint protegido.
- El backend almacena imágenes bajo `uploads/Files/User/{accountId}/Driver/...` y devuelve URLs equivalentes del túnel.
- La cuenta de prueba alcanza `COMPLETED` con perfil, rostro, vehículo, asientos, documentos, fotos y rutas ficticias.
- TypeScript y las verificaciones focalizadas pasan.
- Los errores TypeScript preexistentes fuera del registro se documentan, pero no forman parte del criterio de aceptación ni se modifican.
- Existe un snapshot restaurable de todos los archivos móviles modificados.
