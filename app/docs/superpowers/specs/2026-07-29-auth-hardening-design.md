# Diseño de endurecimiento quirúrgico de Auth

## Objetivo

Elevar la calidad técnica del módulo Auth sin cambiar la lógica de negocio, los contratos HTTP, las rutas de navegación ni el comportamiento esperado por otros módulos.

## Restricciones

- No reestructurar completamente Auth.
- Mantener separados el login normal, el login usado durante el registro de conductor y el login con Google.
- No cambiar endpoints ni formatos aceptados por el backend.
- No cambiar las rutas finales de cada flujo.
- No modificar módulos ajenos salvo que una prueba demuestre que una frontera de Auth exige un ajuste mínimo.
- Escribir y ejecutar una prueba que falle por la carencia concreta antes de modificar código productivo.
- No revisar ni utilizar Git.
- Validar los flujos disponibles en el dispositivo físico ALI-NX3.

## Alcance

## Arquitectura y tratamiento de redundancias

La arquitectura pública actual se conserva. `SessionProvider` seguirá siendo la única autoridad activa para decidir si una sesión remota es válida y los consumidores actuales de `useLogin` mantendrán sus imports.

Las redundancias se tratarán de esta manera:

- `useLogin.ts` y `useLogindriver.ts` permanecerán separados en esta fase. Se corregirán las mismas carencias en ambos, pero no se introducirá una abstracción amplia que pueda alterar sus consumidores o rutas finales.
- La inicialización repetida del usuario después del login permanecerá dentro de cada flujo. Extraerla queda fuera de alcance porque conecta Auth con usuario, SQLite, vehículos y providers.
- `useValidateTokenAuth.ts`, `ValidateToken()` y `authSession.ts` se consideran candidatos a legado. Solo podrán eliminarse si una prueba de contrato y una búsqueda completa demuestran que no tienen consumidores productivos.
- El manejo repetido de errores HTTP sí se concentrará en una función pequeña y pura dentro de Auth, porque actualmente puede producir mensajes vacíos y no cambia ningún contrato público.
- Los indicadores visuales repetidos de contraseña podrán convertirse en un componente local estable a nivel de módulo, sin crear un sistema de componentes compartido.

No se moverán archivos de carpeta, no se renombrarán exports consumidos y no se modificará el orden general de providers.

### 1. Errores y respuestas HTTP

Los servicios de Auth conservarán sus firmas y endpoints actuales. Se normalizará la extracción del mensaje de error para que una respuesta sin `message`, un error de conectividad o un valor inesperado nunca produzcan mensajes vacíos como `Error: undefined`.

No se agregarán reintentos automáticos ni se cambiarán decisiones de autenticación.

### 2. Inicio de sesión

Se conservarán los tres flujos actuales:

- Login normal termina en `/initialscreen`.
- Login del registro de conductor termina en `/register/driver-account/registerAccountDriver`.
- Login con Google termina en `/initialscreen`.

Se corregirá el payload de información del dispositivo que actualmente agrega una llave `}` a los valores desconocidos del navegador. No se extraerá una arquitectura compartida amplia.

La persistencia y validación del token seguirá realizándose antes de navegar.

### 3. Sesión y almacenamiento

`SecureStore` seguirá siendo la fuente del token. Se conservará la migración desde `AsyncStorage`.

No se cambiará el comportamiento de sesión ante falta de conexión. Se revisará que:

- Un token ausente se distinga de una sesión rechazada.
- Un error de conectividad no elimine la sesión.
- Un token rechazado se limpie antes de navegar al login.
- Un fallo de persistencia no deje una sesión parcial.

### 4. Logout

El cierre de sesión seguirá limpiando datos locales incluso si el backend no está disponible. La interfaz no deberá afirmar que el servidor cerró correctamente la sesión cuando esa operación falló.

Se preservará una sola limpieza y una sola navegación.

### 5. Recuperación de contraseña

Se conservarán las rutas y payloads existentes:

- Solicitud de recuperación.
- Validación del código.
- Restablecimiento de contraseña.

El código validado seguirá residiendo únicamente en memoria. Se corregirán problemas técnicos de renderizado y mensajes sin alterar las reglas de contraseña ni el contrato del backend.

### 6. Google Auth

Se mantendrá el flujo actual de `expo-auth-session`. Se corregirán dependencias inestables o efectos capaces de repetir el procesamiento del mismo token, sin cambiar el proveedor, client ID ni endpoint.

### 7. Limpieza limitada

Solo se eliminará código Auth si una búsqueda completa confirma que no tiene consumidores productivos y su ausencia está cubierta por pruebas. No se moverán carpetas ni se renombrarán rutas públicas durante esta fase.

Los componentes auxiliares declarados dentro del render se moverán a nivel de módulo para cumplir las reglas de React sin cambiar su salida visual.

La limpieza se realizará al final, después de que las correcciones activas estén cubiertas y verificadas. El objetivo no será reducir líneas de código, sino retirar únicamente caminos alternativos que puedan competir con `SessionProvider`.

## Pruebas automatizadas

Las pruebas cubrirán como mínimo:

- Fallback estable para errores HTTP sin mensaje.
- Payload correcto de información del dispositivo.
- Conservación de las rutas finales de cada login.
- Resultado honesto de logout con y sin respuesta del backend.
- Ausencia de persistencia del código y contraseña de recuperación.
- Procesamiento único de la respuesta de Google.
- Contratos existentes de token, sesión, logout, registro y recuperación.

Las verificaciones finales serán:

- Suite completa de contratos Auth.
- TypeScript sin emisión.
- ESLint limitado al módulo Auth y sus fronteras directas.
- Suite completa del frontend disponible.

## Validación en ALI-NX3

Con el dispositivo conectado por ADB se comprobará, hasta donde las credenciales y servicios disponibles lo permitan:

- Arranque de la aplicación instalada.
- Acceso a la pantalla de login.
- Validación local de formulario.
- Navegación hacia recuperación de contraseña.
- Ausencia de cierres inesperados durante Auth mediante `adb logcat`.

Los flujos que necesiten credenciales privadas, códigos OTP reales o interacción manual se reportarán como pendientes de confirmación del usuario si no pueden validarse automáticamente.

## Criterios de aceptación

- Ningún endpoint o ruta de Auth cambia.
- Las pruebas existentes siguen pasando.
- Cada carencia corregida tiene una prueba de regresión observada primero en rojo y luego en verde.
- TypeScript continúa pasando.
- Auth queda sin errores de ESLint; las advertencias se eliminan cuando hacerlo no modifica comportamiento.
- La aplicación no presenta errores nativos de Auth durante la prueba posible en ALI-NX3.
- No se realizan cambios en lógica de reservas, viajes, pagos, chat, ubicación ni otros dominios.
