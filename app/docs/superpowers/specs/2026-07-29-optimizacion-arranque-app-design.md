# Diseño de optimización del arranque de la app

## Objetivo

Reducir el tiempo desde que se abre la aplicación hasta que se muestra una
pantalla utilizable, tanto sin sesión (Login) como con sesión activa (Home),
sin modificar el diseño visual ni el comportamiento funcional.

## Evidencia actual

- La primera compilación limpia de Metro tarda aproximadamente 27.6 segundos
  para 6,285 módulos.
- Una segunda compilación tarda aproximadamente 151 ms, pero la aplicación
  demora alrededor de 14 segundos en mostrar la vista.
- Por tanto, la demora recurrente está en la inicialización de la aplicación,
  no en Metro ni en la conexión ADB.
- Las notificaciones de Firebase se inicializan desde dos lugares.
- Providers privados de wallet, usuario, viajes y sockets están montados
  globalmente, incluso en rutas públicas.
- La ubicación se solicita globalmente durante el arranque aunque la vista
  inicial no la necesite.

## Alcance

### Arranque público

El Login debe poder renderizarse sin esperar:

- datos de wallet;
- validación de créditos;
- usuario autenticado;
- viaje actual;
- sockets generales o de chat;
- ubicación;
- registro de notificaciones asociado a una sesión privada.

La carga de fuentes seguirá siendo un requisito previo porque forma parte del
renderizado base. Si falla o se demora, no se introducirá un rediseño; su
comportamiento será tratado como una dependencia esencial y medible.

### Arranque autenticado

La sesión seguirá comprobándose antes de permitir acceso privado. Una vez
validada:

- se montará el árbol de providers privados;
- Home podrá renderizar su estructura sin esperar que terminen todos los datos
  secundarios;
- React Query conservará los estados de carga y error de cada recurso;
- wallet, usuario, score, viajes y sockets mantendrán sus contratos públicos.

### Inicialización de servicios

- `useFirebaseNotifications` tendrá un único punto de ejecución.
- La ubicación dejará de solicitarse desde la inicialización raíz.
- Los providers que requieren identidad o token se montarán solamente con una
  sesión válida.
- Los servicios públicos y la navegación raíz permanecerán disponibles sin
  sesión.
- No se agregarán dependencias nuevas.

## Arquitectura

`RootLayout` conservará los providers verdaderamente globales: área segura,
gestos, React Query, sesión y servicios públicos. Un componente privado,
condicionado por `sessionValid`, agrupará wallet, validación de wallet, usuario,
viaje actual, sockets y notificaciones autenticadas.

El árbol público mostrará la navegación necesaria para Login. El árbol privado
envolverá la misma navegación cuando exista una sesión válida, evitando
duplicar rutas o crear dos navegadores.

La comprobación de sesión continuará distinguiendo una sesión inválida de un
fallo de red. Ninguna optimización permitirá mostrar Home antes de que la sesión
haya sido validada.

## Manejo de errores

- Un fallo de sesión conservará la pantalla actual de reintento.
- Un fallo de wallet, usuario, sockets o notificaciones no bloqueará el
  renderizado completo del Home.
- Los servicios secundarios conservarán sus estados locales de carga y error.
- La ausencia de sesión no se tratará como error para servicios privados:
  simplemente no se montarán ni consultarán.

## Restricciones visuales y funcionales

- No cambiar colores, tipografías, espaciados, componentes ni textos visibles.
- Mantener `<StatusBar hidden />`.
- No modificar endpoints ni contratos del backend.
- No revisar ni utilizar Git.
- No usar subagentes.

## Pruebas y aceptación

Se crearán primero pruebas que fallen y que comprueben:

- una sola inicialización de notificaciones;
- ausencia de solicitud global de ubicación;
- providers privados condicionados por sesión válida;
- wallet y validación de wallet inactivas sin sesión;
- conservación del `StatusBar` oculto y del navegador único.

Después se ejecutarán TypeScript, ESLint y la suite completa. La aceptación
manual se hará en el dispositivo físico:

1. abrir sin sesión y medir hasta Login;
2. abrir con sesión válida y medir hasta Home;
3. cerrar y abrir nuevamente para medir el arranque con caché caliente;
4. verificar que wallet, usuario, viajes, sockets y notificaciones funcionen
   después de iniciar sesión.

El objetivo práctico es eliminar la espera causada por servicios privados en
Login y reducir de forma perceptible la demora recurrente del arranque
autenticado. Las mediciones se reportarán separando Metro de la inicialización
de la aplicación.
