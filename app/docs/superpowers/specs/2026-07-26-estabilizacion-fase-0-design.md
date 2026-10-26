# Diseño de estabilización técnica — Fase 0

Fecha: 26 de julio de 2026  
Proyecto: `C:\app`

## Objetivo

Recuperar una base técnica verificable para la aplicación móvil: eliminar el bloqueo sintáctico, sanear la configuración TypeScript y ESLint, identificar y corregir los errores estáticos reales, y comprobar el arranque en un dispositivo Android físico conectado mediante ADB.

## Alcance

La fase incluye:

- eliminar el placeholder TypeScript inválido que no tiene referencias;
- limpiar entradas inválidas de `tsconfig.json`;
- ajustar ESLint para no analizar artefactos generados;
- ejecutar TypeScript y ESLint de forma independiente;
- corregir errores de compilación y lint por grupos, sin alterar contratos funcionales deliberadamente;
- obtener el diagnóstico exacto de compatibilidad de Expo;
- comprobar la conexión ADB;
- compilar, instalar y abrir la app en el dispositivo físico cuando las validaciones estáticas lo permitan;
- documentar cualquier bloqueo externo o incompatibilidad que requiera actualizar dependencias.

Queda fuera de esta fase:

- cambios en Prisma, migraciones o datos;
- cambios en el backend;
- rediseños visuales;
- correcciones funcionales de autenticación, reservas, pagos u otros módulos;
- instalación o actualización automática de dependencias;
- revisión o modificación de Git.

## Estado inicial confirmado

- Existe un dispositivo Android operativo mediante ADB con modelo `ALI_NX3`.
- También puede aparecer una conexión inalámbrica antigua en estado `offline`; no debe confundirse con el dispositivo activo.
- El archivo `features/Driver/regiset-coount/components/steps/driver/Vehicle-driver/components/Form.component.tsx` contiene sintaxis TypeScript inválida y un elemento HTML `<div>` incompatible con React Native.
- No existen imports ni referencias al placeholder inválido.
- `tsconfig.json` contiene entradas inválidas o accidentales en `include`.
- ESLint alcanza tipos generados de `.expo` y presenta incompatibilidad entre la versión instalada y los plugins/configuración.
- Los comandos de TypeScript y lint pueden tardar o quedar bloqueados; se deben ejecutar por separado y con límites de tiempo observables.

## Enfoque elegido

Se aplicará una estabilización progresiva y conservadora:

1. Retirar únicamente código muerto cuya ausencia de referencias esté comprobada.
2. Corregir primero la configuración que impide observar errores reales.
3. Ejecutar verificadores por separado para atribuir cada fallo correctamente.
4. Corregir errores estáticos en lotes pequeños y volver a verificar después de cada lote.
5. No ocultar módulos mediante exclusiones amplias.
6. No cambiar versiones de paquetes sin entregar antes el diagnóstico y recibir autorización.
7. Usar el dispositivo físico como verificación final de esta fase, no como sustituto de TypeScript o lint.

## Cambios permitidos

### Placeholder inválido

Se eliminará:

`features/Driver/regiset-coount/components/steps/driver/Vehicle-driver/components/Form.component.tsx`

La eliminación está permitida porque:

- no tiene consumidores;
- no exporta una interfaz válida;
- no puede compilar;
- representa código web dentro de un proyecto React Native.

### TypeScript

`tsconfig.json` conservará:

- `expo/tsconfig.base`;
- modo `strict`;
- alias `@/*`;
- fuentes `*.ts` y `*.tsx`;
- tipos de Expo Router y `expo-env.d.ts`.

Se retirarán entradas accidentales como archivos `.txt`, extensiones inválidas y archivos individuales redundantes.

### ESLint

La configuración ignorará al menos:

- `.expo/**`;
- `dist/**`;
- directorios generados nativos o de dependencias cuando corresponda.

No se degradarán reglas solo para conseguir una salida verde. Si la incompatibilidad proviene de versiones instaladas, se documentará el cambio exacto requerido antes de instalar.

### Errores estáticos

Las correcciones se limitarán a:

- sintaxis;
- imports y exports;
- tipos incompatibles;
- rutas tipadas;
- propiedades inexistentes;
- nullability;
- configuración de herramientas.

Si un error requiere decidir comportamiento de negocio, se detendrá ese punto y se reportará por separado.

## Flujo de verificación

Cada etapa debe producir evidencia independiente:

1. Buscar nuevamente referencias al placeholder.
2. Eliminarlo y confirmar que ya no aparece en el inventario.
3. Validar la sintaxis de `tsconfig.json`.
4. Ejecutar TypeScript con salida no decorada y timeout controlado.
5. Clasificar los errores por módulo y corregirlos en lotes.
6. Ejecutar ESLint sobre fuentes, no sobre artefactos generados.
7. Ejecutar Expo Doctor y conservar el detalle de incompatibilidades.
8. Comprobar `adb devices -l`.
9. Confirmar que el dispositivo objetivo está en estado `device`.
10. Ejecutar el flujo Android sin instalar dependencias.
11. Confirmar instalación, apertura y ausencia de error fatal inicial mediante ADB/logs.

## Manejo de desconexión ADB

Antes de cualquier comando Android se comprobará el estado del dispositivo. Si no aparece ningún transporte en estado `device`, no se intentará compilar repetidamente ni seleccionar el transporte `offline`: se informará al usuario para que vuelva a enlazarlo.

## Pruebas

Esta fase modifica principalmente configuración y elimina código muerto. El permiso del usuario cubre no introducir una suite unitaria solo para esos cambios de configuración. Las verificaciones obligatorias son:

- parseo correcto de configuración;
- TypeScript;
- ESLint;
- Expo Doctor;
- build/instalación Android;
- apertura en dispositivo;
- inspección de error fatal de arranque.

Las correcciones que introduzcan funciones o comportamiento nuevo deberán seguir TDD en su fase correspondiente.

## Criterios de terminación

La Fase 0 solo puede considerarse terminada si:

- el placeholder inválido ya no existe;
- `tsconfig.json` contiene únicamente rutas válidas;
- TypeScript termina y su resultado se documenta;
- ESLint termina y su resultado se documenta;
- Expo Doctor termina y las excepciones restantes están explícitamente aceptadas o corregidas;
- ADB reconoce el dispositivo físico;
- la aplicación compila, se instala y abre en el dispositivo, o existe un bloqueo externo concreto documentado que requiere autorización;
- no se tocó Prisma, backend, dependencias ni Git.

