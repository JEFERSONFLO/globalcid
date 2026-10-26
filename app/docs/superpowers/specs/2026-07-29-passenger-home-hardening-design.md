# Diseño de optimización del Home del pasajero

## Objetivo

Dejar el Home del pasajero técnicamente limpio, predecible, tipado, comprobable
y conectado correctamente con sus dependencias del backend, sin cambiar su
diseño visible, navegación ni reglas de negocio.

## Alcance

Este trabajo incluye:

- El Home del pasajero montado en `app/(tabs)/index.tsx`.
- Los componentes que actualmente están dentro de `features/home`.
- Las dependencias de usuario, billetera, suscripción, score, rutas, viajes,
  dispositivos y vehículos disponibles utilizadas directa o indirectamente por
  el Home.
- Los endpoints REST y eventos WebSocket correspondientes en el backend.
- Nombres internos de archivos, organización de carpetas, imports, tipos,
  actualización de datos, estados de carga, estados vacíos, errores y pruebas
  específicas.

El panel principal del conductor queda fuera de esta etapa.

## Fuera del alcance

- No se cambiará el diseño visible, los colores, la distribución ni las
  animaciones.
- No se agregarán capacidades nuevas de negocio.
- No se harán refactorizaciones oportunistas fuera de las dependencias usadas
  por el Home.
- No se creará un endpoint agregado para el Home, salvo que la evidencia
  demuestre que los contratos actuales no permiten un funcionamiento correcto
  o eficiente.
- No se cambiarán endpoints públicos ni rutas de Expo Router únicamente por
  preferencia de nombres.
- No se realizarán operaciones con Git.

## Límites de los módulos

El Home será un módulo de composición:

```text
features/home/
├── components/
│   ├── header/
│   ├── tabs/
│   └── HomeContent.tsx
├── hooks/
│   └── useHomeRefresh.ts
├── screens/
│   └── HomeScreen.tsx
├── types/
└── index.ts
```

Los datos pertenecientes a otro dominio estarán dentro de ese dominio:

- Identidad del usuario y avatar reutilizable: `features/user`.
- Billetera y suscripción: `features/user/wallet`.
- Score: `features/user/score`.
- Rutas: `features/routes`.
- Vehículos disponibles: el dominio existente de vehículos o disponibilidad
  que se seleccione después de revisar sus consumidores.
- Registro del dispositivo FCM: un dominio de dispositivos o autenticación, no
  el Home.

Se simplificarán carpetas anidadas que no representen una separación real, como
`components/Header/components/...`. Los nombres y su capitalización serán
consistentes. Los archivos históricos `.txt` sin consumidores en ejecución se
retirarán del árbol productivo.

## Estado y flujo de datos

`HomeScreen` será responsable únicamente de componer la pantalla y conservar la
pestaña seleccionada.

La pantalla consumirá los hooks establecidos de cada dominio. No creará
instancias duplicadas del estado de billetera o viajes solamente para poder
actualizarlos.

`useHomeRefresh` coordinará la actualización al deslizar hacia abajo:

1. Marcará el Home como actualizándose.
2. Ejecutará las funciones compartidas para actualizar usuario, billetera,
   score, consultas de rutas y vehículos disponibles.
3. Esperará todas las operaciones asíncronas mediante `Promise.allSettled`.
4. Conservará los resultados exitosos aunque falle una dependencia.
5. Ocultará el indicador de actualización únicamente cuando todas las
   operaciones hayan finalizado.

Las emisiones WebSocket que no devuelven una promesa se ejecutarán por separado
y no se tratarán como solicitudes que puedan esperarse, salvo que su contrato se
amplíe con una confirmación.

La billetera y la suscripción tendrán una única fuente compartida de datos. Los
componentes y el refresco consumirán el mismo provider o una abstracción basada
en consultas.

Las rutas utilizarán React Query con claves tipadas y claras. El Home actualizará
específicamente las consultas `QUICK` y `RESERVED`, no una consulta ambigua sin
filtro.

## Reglas de funcionamiento correcto

- El Score mostrará el valor real después de cargar. No sustituirá el resultado
  de la API por un valor fijo.
- Los estados de carga, error, vacío y contenido disponible serán diferentes.
- Cuando sea práctico, los datos correctos existentes permanecerán visibles
  durante una actualización en segundo plano.
- Los componentes no obtendrán errores para después ignorarlos.
- Las listas utilizarán identificadores estables del dominio cuando existan.
- Los servicios devolverán datos tipados o lanzarán errores normalizados; no
  terminarán silenciosamente con `undefined`.
- Los listeners WebSocket usarán callbacks estables y serán retirados durante
  la limpieza.
- La opción de cerrar sesión del menú del Home utilizará el flujo real de cierre
  de sesión que ya fue reforzado. No permanecerá como una acción simulada.

## Política para APIs y navegación

Los endpoints actuales del backend y las rutas de Expo Router son contratos de
compatibilidad. Permanecerán iguales, salvo que las pruebas o la inspección
demuestren alguno de estos problemas:

- El frontend llama una ruta que no coincide con el backend.
- El nombre de una ruta es realmente ambiguo y provoca un uso incorrecto.
- La petición y la respuesta tienen significados incompatibles.
- Un problema de seguridad o funcionamiento no puede resolverse internamente.

Las funciones internas de servicios, hooks, archivos, claves de consultas y
tipos sí podrán renombrarse para mejorar su claridad, actualizando al mismo
tiempo todos sus consumidores.

Si fuera indispensable cambiar un endpoint público o una ruta de navegación, el
cambio actualizará ambos lados e incluirá una decisión de compatibilidad o
migración. Un cambio meramente estético en el nombre no será justificación
suficiente.

## Revisión del backend

Para cada dependencia realmente mostrada o actualizada por el Home se revisará:

- La ruta del controlador y su protección de autenticación.
- La validación del DTO o parámetros de consulta.
- El contrato de retorno del caso de uso.
- El comportamiento del repositorio relacionado con filtros y pertenencia de
  los datos.
- La forma de la respuesta consumida por el frontend.
- Las pruebas existentes y las pruebas de contrato que falten.

El inventario inicial incluye:

- `GET /user/me`
- `GET /credits/me`
- `GET /score/me`
- `GET /app/route/all?type=QUICK|RESERVED`
- Los eventos WebSocket para solicitar y recibir vehículos disponibles.
- `POST /devices/token-fcm`, únicamente si su ubicación actual forma parte del
  inicio del Home.

Los viajes u otras solicitudes ejecutadas actualmente durante la actualización
del Home permanecerán en el alcance solo si alimentan información visible o una
dependencia global ya establecida. El trabajo innecesario se eliminará en vez de
conservarse.

## Manejo de errores

Cada dependencia expondrá un estado de error estable que pueda ser utilizado por
la interfaz. Los errores tendrán mensajes seguros para el usuario y conservarán
información útil para los logs de desarrollo. El fallo de una dependencia no
bloqueará contenido independiente.

La actualización al deslizar hacia abajo terminará de forma honesta: no se
detendrá antes de que finalicen las solicitudes ni quedará bloqueada después de
un error.

## Pruebas y verificación

Las correcciones de funcionamiento seguirán desarrollo guiado por pruebas:

1. Crear o ajustar una prueba específica que falle por el defecto observado.
2. Implementar la corrección mínima.
3. Ejecutar la prueba específica hasta que pase.
4. Refactorizar manteniendo todas las pruebas correctas.

La verificación incluirá:

- Pruebas de contrato para rutas de servicios, parámetros y normalización de
  respuestas.
- Pruebas para las reglas de presentación del Score.
- Pruebas de actualización coordinada, incluido el fallo parcial.
- Pruebas de claves de consultas de rutas y su actualización específica.
- Pruebas del ciclo de vida de listeners WebSocket cuando sea práctico.
- Compilación de TypeScript.
- ESLint para todos los módulos modificados del frontend.
- Pruebas unitarias o de integración relevantes del backend si se modifica.
- Validación manual en el dispositivo físico: tú realizarás todas las
  interacciones solicitadas y yo observaré los logs y el estado.

## Criterios para considerar el trabajo terminado

El trabajo estará terminado cuando:

- El Home visible y su navegación permanezcan iguales.
- Los archivos del Home respeten los límites de dominio y nombres aprobados.
- El código productivo del Home no dependa de implementaciones históricas
  `.txt`.
- Se hayan eliminado las consultas duplicadas de datos del Home.
- La actualización espere correctamente y solicite solamente datos relevantes.
- El Score y los estados de carga, error y vacío funcionen correctamente.
- Los contratos de servicios y WebSocket estén tipados y coincidan con el
  backend.
- Las acciones simuladas del Home utilicen sus flujos reales existentes.
- Las pruebas específicas, TypeScript y ESLint del alcance terminen sin errores.
- Completes las comprobaciones solicitadas en el dispositivo físico sin errores
  relevantes durante la ejecución.
