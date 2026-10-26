# Auditoría integral de la aplicación móvil

Fecha: 26 de julio de 2026  
Proyecto móvil: `C:\app`  
Backend contrastado: `app-reservas-backend`

## 1. Objetivo y alcance

Esta revisión cubre la aplicación móvil completa, organizada por módulos funcionales, y contrasta sus llamadas HTTP con los controladores existentes del backend. Es una auditoría de lectura: no se modificó lógica de negocio, dependencias, esquema Prisma ni datos.

Escala usada:

- **P0 — bloqueante/crítico:** impide compilar, rompe un flujo principal o expone una debilidad de seguridad seria.
- **P1 — alto:** puede producir accesos incorrectos, pérdida de consistencia, cobros/operaciones ambiguas o una función central inutilizable.
- **P2 — medio:** afecta confiabilidad, mantenibilidad, rendimiento o experiencia de usuario.
- **P3 — bajo:** deuda de orden, estilo o mejora preventiva.

## 2. Resumen ejecutivo

La aplicación todavía no está lista para considerarse funcional y segura de extremo a extremo. Los problemas principales son:

1. **La compilación TypeScript está bloqueada** por sintaxis inválida en un archivo del registro de conductor.
2. **La sesión móvil no tiene una validación real** y el endpoint que intenta utilizar no está activo para usuarios móviles en el backend.
3. **Varias rutas HTTP no coinciden con el backend** o apuntan a endpoints inexistentes/protegidos exclusivamente para administradores.
4. **Las pantallas de 2FA y dispositivos activos son simulaciones**, por lo que comunican seguridad que realmente no existe.
5. **El registro de conductor está duplicado** en dos implementaciones que se cruzan entre sí.
6. **Pagos y reservas no tienen una reconciliación robusta**, usan datos temporales en pantallas reales y permiten acciones críticas sin suficiente bloqueo.
7. **Notificaciones, chat y ubicación tienen implementaciones duplicadas o incompletas**.
8. **No hay pruebas automatizadas** y las herramientas de validación actuales tampoco pueden completar una revisión limpia.

### Estado por módulo

| Módulo | Estado | Prioridad dominante |
|---|---|---|
| Compilación y herramientas | Bloqueado | P0 |
| Autenticación y sesión | Inseguro/incompleto | P0 |
| Registro de usuario | Parcial | P1 |
| Alta de conductor | Duplicado/inconsistente | P0 |
| Inicio, rutas y disponibilidad | Integración rota | P0 |
| Reservas, viajes y asientos | Riesgo de inconsistencia | P1 |
| Pagos, créditos y suscripciones | Incompleto | P0/P1 |
| Perfil y seguridad | Seguridad simulada | P0 |
| Chat | Parcial/duplicado | P1 |
| Notificaciones | Incompleto | P1 |
| Ubicación y ciclo conductor | Integración rota | P0/P1 |
| UI y accesibilidad | Insuficiente | P2 |
| Configuración y privacidad | Requiere endurecimiento | P1 |
| Pruebas y observabilidad | Insuficiente | P1 |

## 3. Línea base técnica

- 680 archivos TypeScript/TSX detectados.
- 74 rutas de Expo Router y 101 llamadas de navegación aproximadas.
- 106 llamadas HTTP aproximadas.
- 316 usos de `console.*`.
- 292 usos de `any`.
- 34 archivos `.txt` o artefactos/copias similares dentro del proyecto.
- 10 archivos TypeScript/TSX vacíos o esencialmente stub.
- 0 archivos de pruebas `test/spec`.
- 921 referencias a `TouchableOpacity`/`Pressable`, pero solo 5 propiedades de accesibilidad.
- 40 elementos `Image`, 95 `FlatList`/`ScrollView` y 149 estilos inline.
- El árbol de conductor concentra aproximadamente 192 archivos y contiene dos generaciones paralelas.

## 4. Hallazgos por módulo

### 4.1 Compilación, lint y dependencias

#### P0 — TypeScript no puede completar

Evidencia:

- `features/Driver/regiset-coount/components/steps/driver/Vehicle-driver/components/Form.component.tsx`
- El archivo declara `export const Form.component`, sintaxis inválida en TypeScript.

Impacto:

- `tsc` se detiene en el primer error sintáctico.
- No es posible conocer todavía el conjunto real de errores de tipos que quedan detrás.
- Una compilación de producción puede fallar antes de validar los flujos.

Corrección:

1. Corregir o retirar de la compilación ese componente.
2. Ejecutar `tsc --noEmit`.
3. Resolver la lista completa, no solo el primer error.
4. Agregar un script `typecheck` obligatorio en CI.

#### P1 — ESLint no es ejecutable de forma confiable

Evidencia:

- ESLint 10 falla junto con la configuración/plugin React mientras alcanza `.expo/types/router.d.ts`.
- `eslint.config.js` solo ignora `dist/*`.

Corrección:

- Alinear la versión de ESLint con `eslint-config-expo` compatible con Expo SDK 57.
- Ignorar artefactos generados como `.expo/**`.
- Ejecutar lint sobre código fuente explícito.

#### P1 — Dependencias desalineadas con Expo SDK

`expo-doctor` terminó con 17 comprobaciones correctas y 3 fallidas:

- El proyecto conserva `android/`, por lo que cambios de plugins, esquema y propiedades Android en configuración no se sincronizan automáticamente como en un flujo prebuild limpio.
- Notifee aparece advertido por mantenimiento/compatibilidad.
- Se detectaron 28 diferencias contra las versiones esperadas por Expo SDK 57; por ejemplo `react-native-screens` esperado `~4.26`, instalado `4.25.2`, además de múltiples paquetes Expo con parches distintos.

Corrección:

- Elegir y documentar un solo flujo: proyecto nativo administrado manualmente o prebuild reproducible.
- Ejecutar la alineación recomendada por Expo en una rama controlada.
- Revalidar build Android real después de alinear.

#### P2 — Configuración TypeScript contaminada

`tsconfig.json` incluye entradas anómalas:

- `app/myPerfilsssss.txt}`
- `app/myLocation.tx`
- un archivo individual de pantalla que ya quedaría cubierto por los glob.

Corrección:

- Mantener únicamente los patrones fuente y tipos generados válidos.

### 4.2 Arranque, providers y estado global

#### P0 — El árbol autenticado se inicializa antes de conocer la sesión

Evidencia:

- `app/_layout.tsx`
- Se montan providers que consultan usuario, crédito, viaje actual o sockets aunque todavía no haya una sesión confirmada.
- `SessionProvider` aparece comentado.

Impacto:

- Llamadas 401 al abrir la app.
- Redirecciones y estados de carga competitivos.
- Riesgo de mostrar brevemente estado incorrecto.

Corrección:

- Crear una única máquina de estados de sesión: `booting`, `anonymous`, `authenticated`, `revoked`.
- Montar providers autenticados solamente dentro de `authenticated`.
- Resolver la ruta inicial una vez, después de hidratar y validar la sesión.

#### P1 — Providers duplicados o no montados

Evidencia:

- Hay dos `WalletProvider`.
- La validación de crédito se ejecuta tanto desde contexto como desde un hook independiente.
- `NotificationProviderMessage` se importa pero no se monta; consumidores pueden recibir el contexto por defecto sin efecto.
- `AvailableVehiclesProvider` existe, pero no se monta; `refreshVehicles()` desde login/inicio puede ser un no-op.

Corrección:

- Definir un único propietario por dominio.
- Eliminar contextos sin consumidores o montar el provider correcto.
- Evitar que un estado derivado genere otra consulta idéntica.

### 4.3 Autenticación, sesión y cierre de sesión

#### P0 — La “validación” local acepta cualquier token no vacío

Evidencia:

- `services/auth/authSession.ts`
- La validación efectiva equivale a `!!token`.

Impacto:

- Un token expirado, revocado o manipulado mantiene al cliente en estado autenticado.
- La UI puede navegar a zonas privadas hasta que una llamada aislada falle.

Corrección:

- Consultar un endpoint móvil de sesión protegido por JWT y devolver identidad, estado y permisos/capacidades.
- Tratar 401/403 de forma centralizada.
- No usar decodificación local como prueba de autenticidad.

#### P0 — El endpoint móvil de sesión no existe de forma activa

Contraste backend:

- La app llama `POST /auth/check-session`.
- En el controlador de login móvil del backend, el método equivalente está comentado.
- El endpoint activo con ese nombre pertenece al flujo administrativo y exige un `Staff` administrador.

Impacto:

- Una validación correcta desde la app móvil falla o entra en un contrato destinado a otro actor.

Corrección:

- Implementar un endpoint móvil separado, protegido con el guard JWT de usuario.
- Definir respuesta estable: usuario, rol operativo, estado de cuenta, conductor/empresa y versión de sesión.

#### P0 — Uso incorrecto de Axios

Evidencia:

- `features/auth/service/authService.ts`, método `ValidateToken`.
- `features/user/service/UserService.ts`, logout.
- La configuración con headers se envía como cuerpo del `POST`, no como tercer argumento.

Impacto:

- El backend no recibe el `Authorization` esperado.

Corrección:

- Centralizar un cliente Axios con interceptor.
- Para `POST` sin cuerpo usar `axios.post(url, undefined, config)`.

#### P1 — Token en AsyncStorage

Impacto:

- AsyncStorage no es un almacén de secretos.
- En un dispositivo comprometido o con backup accesible aumenta la exposición.

Corrección:

- Guardar refresh/access credential sensible en almacenamiento seguro del sistema.
- Usar access token corto, rotación de refresh y revocación en backend.

#### P1 — Logout no es atómico ni idempotente

Problemas:

- Limpia y navega desde más de un lugar.
- Reporta éxito incluso si la revocación remota falla.
- `AsyncStorage.clear()` elimina preferencias, progreso de registro, estado FCM y otras claves ajenas a autenticación.
- Algunas operaciones posteriores no se esperan con `await`.

Corrección:

1. Deshabilitar el botón mientras se procesa.
2. Intentar revocación remota con timeout.
3. Borrar solamente claves de autenticación y datos personales en caché.
4. Cerrar sockets y cancelar queries.
5. Resetear navegación una sola vez.
6. Hacer que repetir logout sea seguro.

### 4.4 Registro de usuario

#### P1 — Registro seguido de login automático

Impacto:

- Evita introducir verificación de correo/teléfono como barrera real.
- Mezcla creación de cuenta y establecimiento de sesión.

Corrección:

- Crear cuenta en estado pendiente.
- Verificar el canal requerido.
- Crear sesión únicamente tras validación.

#### P1 — Posible envío de `confirmPassword`

El formulario conserva campos de UI que no deberían viajar al backend. La confirmación debe existir solo para validación local.

#### P2 — Mensaje de error obsoleto

El estado `errorMessage` se actualiza y se lee inmediatamente para el Toast, por lo que React puede mostrar el valor anterior.

Corrección:

- Derivar el mensaje desde la excepción local y usarlo directamente.

#### P2 — Validaciones fragmentadas

Hay reglas diferentes para contraseña y datos personales entre registro, recuperación y cambio de contraseña.

Corrección:

- Compartir esquemas Zod por contrato.
- Hacer coincidir exactamente las reglas del backend.

### 4.5 Alta de conductor

#### P0 — Dos implementaciones activas del mismo flujo

Evidencia:

- `features/Driver/Register`
- `features/Driver/regiset-coount`
- Rutas:
  - `register/driver/registerDriver`
  - `register/driver-account/registerAccountDriver`
- El primer flujo termina enlazando con partes del segundo.

Impacto:

- Estados, endpoints, componentes y validaciones divergentes.
- Correcciones aplicadas en una rama no llegan a la otra.
- El error sintáctico bloqueante está dentro de una de ellas.

Corrección:

1. Definir cuál flujo corresponde al contrato backend actual.
2. Crear una matriz de pasos/backend.
3. Migrar pantallas necesarias a una sola implementación.
4. Cambiar rutas de entrada.
5. Retirar la implementación anterior después de pruebas.

#### P0 — Endpoints de alta incompatibles o inexistentes

La app mezcla:

- `/register-driver`
- `/register-driver-account-guard`
- `/register-driver-account-guard/driver/profile/check-alias`

En backend existen controladores parciales para las dos bases, pero no se encontró:

- `POST` base antiguo con el contrato usado por la app.
- endpoint `check-alias`.

Corrección:

- Publicar un único contrato versionado para el onboarding.
- Generar cliente/tipos desde ese contrato o mantener DTO compartido.

#### P1 — Progreso local puede contradecir al servidor

Los pasos completados se guardan en AsyncStorage y pueden sobrevivir a cambios de cuenta, reinstancias parciales o respuestas fallidas.

Corrección:

- El backend debe ser fuente de verdad.
- La app solo puede cachear un snapshot asociado al ID de usuario y versión del flujo.

#### P1 — Archivos y documentos

Antes de aprobar este módulo se debe comprobar:

- límites de tamaño y MIME;
- compresión;
- reintento idempotente;
- eliminación de temporales;
- estado de revisión;
- no registrar rutas/URLs firmadas;
- cifrado y retención del material de identidad.

### 4.6 Inicio, rutas y disponibilidad

#### P0 — Listado de rutas usa un endpoint administrativo

Contraste:

- La app consulta `/Routes/all?type=...` como pasajero.
- Backend expone `GET /Routes/all` en controlador administrativo con `@AdminAuthorized('view_routes')`.

Impacto:

- El pasajero normal recibirá 401/403.
- Exponer el endpoint sin guard para “hacerlo funcionar” sería una regresión de seguridad.

Corrección:

- Crear endpoint público/autenticado de catálogo móvil, con DTO reducido y filtros permitidos.
- Conservar el endpoint administrativo separado.

#### P0 — Disponibilidad de vehículo no coincide

- App: `/vehicle/available?...`
- Backend: `/vehicle/available/for/:routeId`

Corrección:

- Elegir el contrato definitivo y tipar parámetros/respuesta.

#### P1 — Consulta con límite extremo

El listado de conductores disponibles solicita `limit=100000000000`.

Impacto:

- Consulta costosa, payload enorme y potencial denegación de servicio accidental.

Corrección:

- Paginación real, límite máximo en backend y carga incremental.

#### P2 — Pull-to-refresh termina antes que las consultas

La pantalla Home dispara varios `refresh` sin esperarlos y apaga el indicador inmediatamente.

Corrección:

- `await Promise.allSettled(...)`.
- Mostrar errores parciales sin descartar resultados válidos.

#### P2 — Uso de `FlatList` como contenedor vacío

Hay una lista con `data=[]` y `renderItem={null}` usada esencialmente como `ScrollView`.

Corrección:

- Usar `ScrollView` o una única `FlatList` con header y contenido virtualizado.

### 4.7 Reservas, viajes, asientos e historial

#### P1 — Colisión de caché entre asientos V1 y V2

Dos hooks diferentes utilizan la misma `queryKey`:

- `["seats", busId]`

Impacto:

- Una respuesta con forma V1 puede alimentar una pantalla V2 o viceversa.

Corrección:

- Claves versionadas y completas, por ejemplo `["bus-seats", "v2", tripId, busId]`.

#### P1 — Acciones críticas sin protección contra doble envío

Ejemplos:

- Confirmar reserva.
- Seleccionar/pagar asiento.
- Recoger pasajero en detalle de viaje.

Problemas:

- falta de `await` consistente;
- botones no siempre se bloquean;
- no se observa idempotency key.

Corrección:

- Estado `pending`, botón deshabilitado y clave idempotente generada por operación.
- Backend debe responder el resultado previo ante repetición.

#### P1 — Estado crítico serializado en parámetros de ruta

Se transportan objetos completos de conductor/reserva mediante params y se usa `JSON.parse` sin protección.

Impacto:

- URLs grandes, datos obsoletos, crash ante params malformados y exposición en logs/historial.

Corrección:

- Navegar solo con IDs opacos.
- Reconsultar o leer caché normalizada.
- Validar params con un esquema.

#### P1 — Endpoint con espacio final

- App: `"/Trip/run "`
- Backend: `"/Trip/run"`

Debe corregirse porque puede dar 404 o diferencias según proxy.

#### P2 — Rutas de retorno inválidas

Se encuentran destinos como `/(tabs)/historial` y `/(tabs)/profile` que no coinciden necesariamente con el árbol real.

Corrección:

- Activar typed routes sin escapes.
- Centralizar nombres de rutas.

#### P1 — Pantallas de éxito con datos ficticios

Se observaron valores por defecto visibles:

- `RES-123456`
- `Juan Pérez`
- `Visa ****1234`
- `S/150`

Impacto:

- Un usuario puede creer que la transacción terminó con datos que no corresponden.

Corrección:

- La pantalla de éxito debe consumir una confirmación inmutable del backend.
- Si falta, mostrar error de reconciliación, nunca datos simulados.

#### P2 — Moneda inconsistente

Se mezclan `$` y `S/`.

Corrección:

- Transportar moneda ISO y monto en unidad menor.
- Formatear por locale mediante una utilidad común.

### 4.8 Pagos, créditos, suscripciones y billetera

#### P0 — Retorno de checkout sin reconciliación confiable

La app abre enlaces externos para OAuth/checkout, pero no se observa un flujo completo que:

1. valide el dominio/esquema;
2. reciba un deep link propio;
3. consulte al backend;
4. verifique el estado con el proveedor;
5. refresque saldo/suscripción;
6. maneje pendiente, cancelado y fallido.

Impacto:

- La UI puede quedar desactualizada o asumir éxito por haber abierto/cerrado el navegador.

Corrección:

- Nunca confiar en parámetros del deep link como confirmación.
- Reconciliar por ID de operación contra backend y webhook.

#### P1 — Apertura de URL sin allowlist

Las URLs recibidas se abren sin una validación estricta de protocolo y host.

Corrección:

- Permitir solo `https` y hosts explícitos del proveedor, además del esquema propio controlado.

#### P1 — Correo de pagador editable

La suscripción permite introducir manualmente un email distinto de la cuenta.

Corrección:

- Usar identidad verificada del backend.
- Si el proveedor exige otro correo, tratarlo como dato de facturación separado y validado.

#### P0 — Pantalla Mercado Pago del conductor usa datos simulados

Incluye:

- saldo estimado `1250.75`;
- pendiente `320.5`;
- fecha del año 2024;
- “desconectar” limitado a `console.log`.

Corrección:

- Marcar la pantalla fuera de producción o conectarla completamente.
- No mostrar acciones que no ejecutan nada.

#### P1 — Paquetes de crédito no envían el token

`getCreditPackages` obtiene el token, pero no lo incorpora a la llamada.

Corrección:

- Eliminar manejo manual y usar el cliente autenticado común.

#### P1 — Consultas de billetera duplicadas

Contexto, hook y validación de crédito pueden consultar el mismo estado.

Corrección:

- Un único query cacheado por usuario.
- Invalidar después de una operación confirmada.

### 4.9 Perfil, seguridad, dispositivos y eliminación

#### P0 — 2FA es una simulación

La pantalla usa:

- secreto fijo `JBSWY3DPEHPK3PXP`;
- email `usuario@ejemplo.com`;
- códigos de recuperación hardcodeados;
- `setTimeout` en lugar de endpoints.

Impacto:

- Da una falsa sensación de protección.
- El mismo secreto mostrado en clientes no puede considerarse segundo factor.

Corrección:

- Ocultar la función hasta implementar enrollment/confirmación/desactivación en backend.
- Generar secreto individual en servidor, mostrarlo una sola vez y cifrarlo.
- Guardar códigos de recuperación hasheados.
- Exigir reautenticación para cambios.

#### P0 — Dispositivos activos también es una simulación

La pantalla contiene IP y dispositivos fijos; cerrar una sesión remota solo hace `console.log`.

Corrección:

- Modelar sesiones en backend con ID, fecha, dispositivo aproximado y revocación.
- No fingir precisión de IP/ubicación que el sistema no posee.

#### P1 — Cambio/recuperación de contraseña mezclados

Problemas:

- botón de enviar código muestra una alerta simulada;
- reenviar no tiene handler;
- existe lógica simulada sin uso;
- el regex no aplica el mínimo de 8 indicado en la UI;
- mezcla endpoints autenticados y públicos.

Corrección:

- Separar “cambiar contraseña con sesión” de “recuperar contraseña”.
- Invalidar otras sesiones tras cambio sensible, según política del producto.

#### P1 — Eliminación de cuenta frágil

Problemas:

- código de verificación dentro de la URL;
- código pasado entre pantallas por params;
- longitud rígida de 32 caracteres;
- logout posterior no esperado;
- ruta de retorno posiblemente inválida.

Corrección:

- Código en body, TTL, límite de intentos y nonce de propósito único.
- Confirmación final reautenticada.
- Soft-delete/anonimización según reglas del negocio y obligaciones legales.
- Revocar todas las sesiones antes de limpiar el cliente.

#### P1 — PII local en texto claro

Se guardan DNI, email y teléfono en SQLite sin una capa de cifrado visible.

Corrección:

- Minimizar lo almacenado.
- Cifrar datos realmente necesarios y borrar al cerrar sesión.
- Revisar backups Android.

### 4.10 Chat

#### P1 — Dos implementaciones de socket

Hay dos clientes/abstracciones para chat.

Impacto:

- conexiones duplicadas, listeners repetidos, mensajes duplicados y fugas.

Corrección:

- Un único administrador de socket dependiente de la sesión.
- Suscripción/desuscripción explícita y reconexión con backoff.

#### P1 — Lectura marcada durante renderizado

`markAsRead(id)` se invoca al renderizar elementos de conversación.

Impacto:

- múltiples llamadas por rerender;
- mensajes fuera de pantalla pueden marcarse como leídos.

Corrección:

- Marcar al entrar a la conversación o al confirmar visibilidad.

#### P2 — Indicador de escritura global incorrecto

La UI toma el primer usuario global que escribe, no necesariamente el interlocutor de la conversación activa.

Corrección:

- Indexar presencia/escritura por `conversationId`.

### 4.11 Notificaciones

#### P1 — Acciones de Notifee sin manejadores

Se muestran acciones de responder/marcar como leído, pero no se observan handlers foreground/background que ejecuten el resultado.

Corrección:

- Registrar eventos antes de mostrar botones.
- Si una acción no funciona, no exponerla.

#### P1 — Deep links remotos no validados

Datos FCM pueden terminar en `Linking.openURL`.

Impacto:

- apertura de esquemas o hosts no deseados si el payload se manipula.

Corrección:

- Mapear tipos de notificación a rutas internas conocidas.
- No aceptar URLs arbitrarias.

#### P1 — Solicitud de permisos agresiva

El flujo combina permisos de notificación, ubicación y cámara y puede repetir mientras exista denegación.

Corrección:

- Solicitar cada permiso justo antes de su función.
- Respetar “denegado” y explicar cómo habilitarlo sin bucle.

#### P2 — Datos sensibles en logs

Se registran token FCM y mensajes completos.

Corrección:

- Eliminar logs en producción y redactar identificadores.

### 4.12 Ubicación y operación del conductor

#### P0 — Endpoint de ubicación incompatible

- App: `/location/my`
- Backend: `/location/my-location/update`

Además, el método backend `myLocation` declara un DTO sin decorador `@Body()`, por lo que puede recibir `undefined`.

Corrección:

- Alinear nombre/método/DTO.
- Agregar validación y pruebas de contrato.

#### P1 — No se observa seguimiento continuo robusto

La app obtiene posiciones puntuales, pero no un ciclo completo de conducción con:

- foreground/background;
- frecuencia adaptativa;
- permisos por plataforma;
- reanudación;
- ahorro de batería;
- cola offline;
- señal explícita de fin del viaje.

Corrección:

- Diseñar este subsistema como módulo separado, no como llamadas aisladas.

#### P1 — Servicios duplicados y autenticación desigual

Hay más de un servicio de ubicación; uno no incorpora JWT.

Corrección:

- Unificar cliente y política de autenticación.

#### P1 — Endpoints de conductor no encontrados en backend

No se encontraron controladores para las llamadas:

- `/driver/profile/me`
- `/driver/history/trips`
- `/driver/reservation/driver`
- `/driver/seat/me`
- `/driver/valid/status`

Corrección:

- Confirmar si son contratos obsoletos o módulos backend aún no implementados.
- No avanzar UI dependiente hasta cerrar cada contrato.

### 4.13 Configuración Android, privacidad y seguridad del cliente

#### P1 — Backup Android habilitado

El manifest mantiene `android:allowBackup="true"`.

Impacto:

- Puede ampliar la exposición de almacenamiento local dependiendo de versión/política del dispositivo.

Corrección:

- Definir reglas explícitas de backup y excluir tokens, PII, SQLite sensible y caches.

#### P1 — Permisos Android amplios

Se solicitan permisos de ubicación, cámara, multimedia/notificaciones, entre otros. Deben justificarse por función y versión Android.

Corrección:

- Eliminar permisos no usados.
- Aplicar permisos granulares modernos.
- Documentar propósito y momento de solicitud.

#### P2 — Configuración/versionado divergente

- `package.json` declara versión `1.0.0`.
- La configuración de app/build maneja otro versionado y EAS usa versión remota.

Corrección:

- Elegir una fuente de verdad y documentar cómo se incrementa.

#### P2 — Código nativo y configuración administrada

Con `android/` presente, cambiar solo `app.config` no garantiza que el proyecto nativo quede actualizado.

Corrección:

- Agregar una verificación reproducible del manifest/Gradle resultante.

### 4.14 UI, accesibilidad y rendimiento

#### P1 — Accesibilidad casi ausente

Métrica:

- 921 referencias a controles interactivos.
- Solo 5 propiedades `accessibilityLabel`, `accessibilityRole`, `accessibilityHint` o `accessibilityState`.
- Las 5 detectadas se concentran en un header del dashboard.

Impacto:

- Lectores de pantalla no pueden identificar gran parte de botones, iconos, asientos, modales y controles.

Corrección:

1. Crear wrappers accesibles para botón de icono, input, modal, tarjeta seleccionable y asiento.
2. Añadir estado seleccionado/deshabilitado.
3. Probar TalkBack y tamaños de fuente.
4. Verificar contraste y objetivos táctiles.

#### P2 — Listas y scroll anidados

Se detectan pantallas con `FlatList` dentro de `ScrollView`, por ejemplo disponibilidad de buses.

Impacto:

- virtualización anulada, warnings y rendimiento pobre.

Corrección:

- Una sola lista virtualizada por eje.

#### P2 — Componentes grandes y estilos dispersos

Hay pantallas de hasta aproximadamente 760 líneas y 149 estilos inline.

Corrección:

- Extraer lógica a hooks de dominio y piezas visuales pequeñas.
- Mantener tokens compartidos de color, espacio y tipografía.

#### P2 — Keys por índice y objetos completos en navegación

Corrección:

- Usar IDs estables.
- Navegar por ID, no por JSON completo.

#### P2 — Estados vacíos/carga/error inconsistentes

Varias consultas ignoran `error` o dejan pantallas en blanco.

Corrección:

- Definir componentes compartidos para loading inicial, refresh, vacío, error recuperable y error bloqueante.

### 4.15 Calidad, pruebas y observabilidad

#### P1 — No existe suite de pruebas

- 0 archivos `test/spec`.
- `package.json` no tiene scripts `test` ni `typecheck`.

Cobertura mínima recomendada:

- unitarias para esquemas, dinero, sesión y adaptadores;
- integración de hooks/servicios con HTTP simulado;
- componentes para formularios y estados;
- contratos contra backend;
- E2E de login, registro, reserva, pago, viaje y logout.

#### P1 — Ausencia de pruebas de contrato

La cantidad de endpoints incompatibles muestra que frontend y backend evolucionan por separado.

Corrección:

- OpenAPI o DTO compartido.
- CI que compruebe que cada endpoint móvil existe, método/params coinciden y respuesta valida.

#### P2 — Logging excesivo y sin redacción

316 usos aproximados de `console.*`.

Corrección:

- Logger por niveles, deshabilitado/redactado en producción.
- Nunca registrar tokens, DNI, emails completos, payload FCM ni respuestas de pago.

#### P2 — Tipado debilitado

292 usos aproximados de `any`.

Corrección:

- Priorizar límites externos: respuestas HTTP, params de rutas, notificaciones, sockets y formularios.

#### P2 — Archivos obsoletos y stubs

Existen carpetas `no-used`, copias `.txt`, nombres provisionales y archivos vacíos.

Corrección:

- Clasificar en: usado, reemplazado, prototipo o desconocido.
- Eliminar solo después de confirmar imports/rutas y conservar historial en control de versiones.

## 5. Contratos móvil/backend que deben cerrarse primero

| Función | App móvil | Backend observado | Resultado |
|---|---|---|---|
| Validar sesión móvil | `/auth/check-session` | método móvil comentado; activo es admin | Bloqueado |
| Listar rutas | `/Routes/all?type=...` | endpoint administrativo con permiso | Bloqueado |
| Vehículos disponibles | `/vehicle/available?...` | `/vehicle/available/for/:routeId` | No coincide |
| Actualizar ubicación | `/location/my` | `/location/my-location/update` | No coincide |
| Ejecutar viaje | `/Trip/run ` | `/Trip/run` | Espacio inválido |
| Perfil conductor | `/driver/profile/me` | no encontrado | Inexistente/obsoleto |
| Historial conductor | `/driver/history/trips` | no encontrado | Inexistente/obsoleto |
| Reservas conductor | `/driver/reservation/driver` | no encontrado | Inexistente/obsoleto |
| Asientos conductor | `/driver/seat/me` | no encontrado | Inexistente/obsoleto |
| Estado conductor | `/driver/valid/status` | no encontrado | Inexistente/obsoleto |
| Alias conductor | `.../driver/profile/check-alias` | no encontrado | Inexistente/obsoleto |

Observación adicional de seguridad backend:

- Algunos endpoints de vehículo/asientos no muestran el mismo guard JWT que sus vecinos. Debe revisarse deliberadamente; no conviene “arreglar” la app exponiendo rutas administrativas o retirando guards.

## 6. Orden recomendado de corrección, módulo por módulo

### Fase 0 — Recuperar una base verificable

1. Corregir sintaxis bloqueante.
2. Alinear ESLint/Expo y limpiar `tsconfig`.
3. Agregar scripts `typecheck`, `lint`, `test`.
4. Ejecutar build Android de desarrollo.

Criterio de salida:

- TypeScript y lint completan.
- Expo Doctor sin incompatibilidades críticas aceptadas implícitamente.
- La app abre sin errores fatales.

### Fase 1 — Autenticación, sesión y providers

1. Endpoint de sesión móvil real.
2. Cliente HTTP único e interceptor 401.
3. Almacenamiento seguro.
4. Provider de sesión como raíz.
5. Providers privados montados después de autenticar.
6. Logout atómico y revocación.

Criterio de salida:

- Token expirado/revocado no entra.
- Solo una sesión/socket por usuario.
- Logout local y remoto funcionan incluso con red intermitente.

### Fase 2 — Registro normal

1. DTO único y reglas compartidas.
2. Verificación de cuenta.
3. Errores fiables.
4. Pruebas de duplicados y reintento.

### Fase 3 — Registro de conductor

1. Elegir una implementación.
2. Cerrar contratos backend paso por paso.
3. Migrar y retirar duplicados.
4. Hacer al servidor fuente de verdad.
5. Probar documentos, vehículo, rutas, asientos y revisión.

### Fase 4 — Catálogo, búsqueda y disponibilidad

1. Endpoint móvil de rutas.
2. Contrato de vehículos/conductores disponibles.
3. Paginación.
4. Estados de carga/error/refresh.

### Fase 5 — Reservas, asientos y viajes

1. Separar cachés V1/V2.
2. Navegación por IDs.
3. Idempotencia.
4. Máquina de estados de reserva/viaje.
5. Eliminar datos simulados.

### Fase 6 — Pagos, créditos y suscripciones

1. Validación de URLs.
2. Deep link controlado.
3. Webhooks y reconciliación.
4. Saldos cacheados desde una fuente.
5. Retirar pantallas simuladas.

### Fase 7 — Perfil y seguridad

1. Ocultar 2FA/dispositivos hasta que sean reales.
2. Implementar sesiones remotas.
3. Separar cambio y recuperación de contraseña.
4. Endurecer eliminación y manejo de PII.

### Fase 8 — Chat, notificaciones y ubicación

1. Un socket.
2. Lecturas e indicador de escritura por conversación.
3. Acciones Notifee reales.
4. Rutas internas allowlisted.
5. Ciclo de ubicación de conductor completo.

### Fase 9 — Accesibilidad, rendimiento y pulido

1. Componentes accesibles base.
2. Eliminar listas anidadas.
3. Unificar diseño/moneda/estados.
4. Reducir componentes grandes y deuda `any`.

### Fase 10 — Calidad de entrega

1. Pruebas unitarias, integración, contrato y E2E.
2. CI obligatorio.
3. Logging y monitoreo de errores con redacción.
4. Checklist de release y pruebas en dispositivo real.

## 7. Pruebas de aceptación imprescindibles

### Autenticación

- Login correcto, credenciales erróneas y rate limit.
- Token expirado, revocado y manipulado.
- Inicio en frío sin red.
- Logout con backend disponible/no disponible.
- Restablecimiento de contraseña y revocación de sesiones.

### Registro

- Email/DNI/teléfono duplicados.
- Código expirado, incorrecto y reenvío limitado.
- Reinicio de app a mitad del flujo.
- Cambio de usuario en el mismo dispositivo.

### Conductor

- Cada paso guarda exactamente una vez.
- Reintento de upload.
- Rechazo/aprobación de documentos.
- Vehículo, ruta y layout de asientos coherentes.

### Reserva y viaje

- Dos usuarios compiten por el mismo asiento.
- Doble toque no duplica reserva/cobro.
- Viaje cambia solo por transiciones permitidas.
- Reanudación después de perder red.

### Pago

- Aprobado, rechazado, pendiente, cancelado y callback falso.
- App cerrada durante checkout.
- Webhook retrasado o repetido.
- Saldo final coincide con backend.

### Comunicación y ubicación

- Reconexión de socket.
- Mensaje duplicado/fuera de orden.
- Acción de notificación en background.
- Permiso de ubicación denegado/revocado.
- Tracking termina al finalizar el viaje.

## 8. Comandos ejecutados y limitaciones

Validaciones ejecutadas:

- inventario con `rg`;
- revisión estática de rutas, providers, servicios y pantallas;
- comparación manual de endpoints con controladores backend;
- `tsc --noEmit`;
- lint del proyecto;
- `expo-doctor`.

Limitaciones:

- TypeScript no pudo avanzar más allá del primer error sintáctico; pueden existir errores adicionales.
- ESLint falló por incompatibilidad de herramientas antes de producir un reporte completo.
- No existen pruebas automatizadas para ejecutar.
- No se realizaron llamadas reales a servicios externos, pagos, correo, FCM ni sockets.
- No se modificó ni migró Prisma.

## 9. Definición de “módulo terminado”

Un módulo no debe marcarse como terminado solo porque su pantalla se vea bien. Debe cumplir:

- contrato frontend/backend documentado y probado;
- autenticación/autorización correcta;
- loading, vacío, error, reintento y offline definidos;
- acciones críticas idempotentes;
- datos simulados eliminados;
- accesibilidad básica;
- logs sin secretos/PII;
- pruebas automatizadas proporcionales al riesgo;
- validación en dispositivo Android real;
- sin regresiones en TypeScript, lint y build.

## 10. Recomendación inmediata

El siguiente trabajo debe comenzar por **Fase 0** y después **Fase 1**. Corregir pantallas aisladas antes de recuperar compilación y sesión confiable aumentaría la divergencia. Una vez que compilación, sesión y cliente HTTP sean estables, conviene avanzar exactamente en el orden de fases, cerrando un módulo con sus pruebas antes de abrir el siguiente.
