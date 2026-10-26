# Resultados de estabilización — Fase 0

Fecha: 2026-07-26  
Proyecto: aplicación móvil `C:\app`

## Resultado alcanzado

- Dependencias de Expo alineadas con SDK 57 mediante `expo install --fix`.
- ESLint corregido a una versión 9 compatible con `eslint-config-expo`.
- TypeScript compila sin errores (`tsc --noEmit`: código 0).
- Compilación Android debug completada (`BUILD SUCCESSFUL`).
- APK instalado y actividad iniciada en el dispositivo físico `ALI_NX3`.
- Bloqueo de resolución de Notifee corregido declarando su repositorio Maven local.
- Metro inicia y genera el bundle Android completo (6231 módulos).
- El proceso Android permanece activo y no registra excepciones fatales.

## Corrección nativa aplicada

Gradle no podía resolver `app.notifee:core:+` porque el artefacto solo existe en:

`node_modules/@notifee/react-native/android/libs`

La integración del paquete no incorporaba ese repositorio a la resolución efectiva
del proyecto raíz. Se añadió explícitamente en `android/build.gradle`. La misma
compilación que fallaba pasó después del cambio.

## Verificaciones

| Comprobación | Resultado |
|---|---|
| TypeScript | Correcto, 0 errores |
| ESLint ejecutable | Correcto, ESLint 9.39.5 |
| Estado ESLint del código | 121 errores y 271 advertencias preexistentes |
| Expo Doctor | 15/17 comprobaciones |
| Gradle / APK debug | Correcto |
| Instalación en dispositivo | Correcta |
| Arranque de actividad Android | Correcto, proceso estable |
| Generación del bundle Metro | Correcta |
| Renderizado inicial | Pendiente: pantalla oscura después del bundle |

## Deuda detectada que debe tratarse por módulos

1. ESLint reporta principalmente reglas de hooks de React 19 relacionadas con
   efectos y referencias animadas. Deben revisarse por comportamiento; no se
   desactivaron globalmente ni se aplicó un arreglo masivo.
2. Expo Doctor advierte que hay carpetas nativas junto con propiedades de
   configuración Prebuild que no se sincronizan automáticamente.
3. Expo Doctor marca `@notifee/react-native` como no mantenido según React Native
   Directory.
4. `pnpm.overrides` permanece en `package.json`, pero pnpm 10 indica que debe
   residir en `pnpm-workspace.yaml`.
5. El bundle termina, pero la interfaz no se monta. La actividad puede mantenerse
   visible y sin crash cuando se inicia primero de forma explícita.

## Próximo diagnóstico recomendado

La instrumentación temporal en la entrada del módulo, `RootLayout`,
`useAppInitialization` e `Index` no llegó a ejecutarse y fue retirada. Metro sí
terminó el bundle incremental y Android mantuvo la actividad visible. Por tanto,
el límite pendiente está antes de evaluar el módulo raíz: entrega/carga del bundle
y arranque del runtime JavaScript del development client. El siguiente paso debe
inspeccionar la configuración del development client, Hermes y Expo Updates, y
compararla con una app nativa regenerada de referencia antes de modificar lógica
de React.
