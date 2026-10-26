# Alineación mínima del arranque Expo

Fecha: 2026-07-28  
Proyecto: aplicación móvil `C:\app`

## Objetivo

Alinear la configuración declarativa de Expo con el APK Android que ya fue
verificado usando Hermes y New Architecture, y retirar del árbol de rutas un
parche inefectivo sin eliminar su contenido histórico.

## Alcance aprobado

1. En `app.config.js`:
   - cambiar `jsEngine` de `jsc` a `hermes`;
   - cambiar `newArchEnabled` de `false` a `true`.
2. En `app/_layout.tsx`:
   - retirar exclusivamente la importación `./patchScrollView`.
3. Preservar `app/patchScrollView.ts` como
   `app/patchScrollView.legacy.txt`, sin modificar su contenido.

## Fuera de alcance

- Rutas y navegación.
- Configuración o corrección de ESLint.
- Los 121 errores actuales de ESLint.
- Autenticación, tokens, sockets, notificaciones y logs.
- Lógica de negocio o componentes funcionales.
- Prisma, backend y panel administrativo.
- Dependencias o instalaciones.

## Portabilidad

Los cambios no introducirán rutas absolutas, separadores específicos de Windows
ni referencias a `C:\app`. Se conservarán imports y rutas relativas compatibles
con Windows, Linux y EAS Build.

## Verificación

Después de implementar:

1. comprobar que no existe una importación activa de `patchScrollView`;
2. comprobar que Expo reporta Hermes y New Architecture en su configuración;
3. ejecutar TypeScript sin emisión;
4. ejecutar Expo Doctor;
5. compilar Android;
6. instalar y abrir la aplicación en el dispositivo físico conectado;
7. confirmar que Metro completa el bundle y que la actividad permanece activa.

Los errores ESLint existentes se registrarán como deuda fuera de alcance y no se
usarán para ampliar esta intervención.
