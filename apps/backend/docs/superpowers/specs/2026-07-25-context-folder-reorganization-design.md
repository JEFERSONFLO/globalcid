# Diseño: reorganización de capas por contexto

## Objetivo

Ordenar las capas internas del backend de acuerdo con los tres contextos
actualmente definidos en `src/presentation/rest`: `admin`, `app` y `panelbus`.
La reorganización debe facilitar la ubicación de archivos sin modificar el
comportamiento de la aplicación.

## Alcance

La reorganización cubre:

- `src/aplication/dtos`
- `src/aplication/interfaces`
- `src/aplication/use-cases`
- `src/domain/repositories`
- `src/infrastructure/persistence/prisma`

Los contextos `drivers`, `common`, `public`, `shared` y `sunat` no serán
reorganizados en este trabajo porque todavía no están completamente definidos.
Tampoco se cambiará la arquitectura por capas ni se agruparán verticalmente
DTOs, casos de uso y repositorios.

## Estructura objetivo

Cada capa incluida tendrá carpetas de primer nivel para los contextos definidos:

```text
<capa>/
├── admin/
├── app/
├── panelbus/
└── <elementos pendientes o compartidos>
```

Las agrupaciones funcionales existentes se conservarán debajo del contexto. Por
ejemplo, un DTO exclusivo de pagos de la aplicación pasará de
`dtos/payments/...` a `dtos/app/payments/...`.

## Reglas de clasificación

1. La clasificación se determinará por los consumidores reales del archivo:
   controladores, casos de uso, módulos y providers.
2. Un archivo utilizado exclusivamente por `admin`, `app` o `panelbus` se
   moverá al contexto correspondiente.
3. Un archivo utilizado por dos o más contextos no se duplicará ni se asignará
   arbitrariamente. Permanecerá temporalmente en su ubicación actual hasta que
   exista una definición aprobada para elementos compartidos.
4. Los elementos pertenecientes a contextos fuera del alcance permanecerán
   intactos.
5. Las carpetas funcionales actuales se moverán completas cuando todos sus
   archivos pertenezcan al mismo contexto. Si una carpeta mezcla consumidores,
   solo se moverán los archivos que puedan clasificarse sin ambigüedad.

## Contratos e implementaciones de repositorios

Los contratos seguirán en `src/domain/repositories` y las implementaciones
Prisma seguirán en `src/infrastructure/persistence/prisma`. No se mezclarán las
capas.

Cuando un contrato y su implementación pertenezcan exclusivamente a un
contexto, ambos tendrán rutas funcionales equivalentes:

```text
src/domain/repositories/app/chat/chat.repository.ts
src/infrastructure/persistence/prisma/app/chat/chat.repository.ts
```

Si un contrato tiene implementaciones o consumidores en más de un contexto, el
contrato permanecerá temporalmente fuera de las carpetas contextuales. Cada
implementación exclusiva sí podrá estar dentro de su contexto. Por ejemplo:

```text
src/domain/repositories/auth/login.repository.ts
src/infrastructure/persistence/prisma/admin/auth/login.repository.ts
src/infrastructure/persistence/prisma/app/auth/login.repository.ts
```

## Normalización de nombres

Los nombres se modificarán únicamente cuando exista una confusión objetiva:

- archivos DTO con sufijos incorrectos, incompletos o propios de otra capa;
- errores ortográficos evidentes;
- nombres genéricos que no identifican el dato representado;
- diferencias de mayúsculas y minúsculas que puedan fallar en sistemas de
  archivos sensibles a capitalización.

Los DTOs usarán nombres de archivo en `kebab-case` terminados en `.dto.ts`.
Los contratos e implementaciones de repositorio terminarán en
`.repository.ts`. Los nombres de clases exportadas solo cambiarán cuando sea
necesario para corregir una ambigüedad; en ese caso se actualizarán todos sus
consumidores. Se priorizará el renombre de archivos y carpetas sobre el renombre
de clases, ya que el nombre de una clase también puede aparecer en la
documentación generada por Swagger.

No se realizarán renombres puramente estéticos que amplíen innecesariamente el
cambio.

### Inmutabilidad interna de los DTOs

Esta reorganización no modificará ningún elemento dentro de las clases DTO. Se
conservarán exactamente:

- nombres de propiedades;
- tipos y valores predeterminados;
- decoradores de validación, transformación y documentación;
- opcionalidad y nulabilidad;
- herencia, constructores y métodos existentes.

Los nombres de las clases DTO podrán corregirse únicamente cuando sean
ambiguos o erróneos y siempre actualizando todos sus consumidores. No se
renombrará una propiedad para hacerla más consistente, porque eso alteraría el
contrato HTTP y podría afectar a clientes existentes.

## Actualización de referencias

Después de cada movimiento o renombre se actualizarán:

- imports absolutos con prefijo `src/`;
- imports relativos;
- imports de módulos NestJS;
- registros de providers y exports;
- referencias de pruebas.

La inyección de dependencias, los tokens, los providers y los exports
conservarán su comportamiento actual.

## Manejo de ambigüedades y errores

Si no hay evidencia suficiente para asignar un archivo a un contexto, el
archivo no se moverá. La decisión pendiente se documentará en el reporte final.

Los errores de compilación producidos por rutas antiguas se corregirán como
parte de la migración. No se aprovechará la reorganización para cambiar reglas
de negocio, consultas Prisma, contratos públicos ni endpoints.

## Estrategia de implementación

La migración se hará por capa y en grupos coherentes:

1. inventariar consumidores y crear un mapa de origen a destino;
2. reorganizar DTOs e interfaces;
3. reorganizar contratos de repositorios;
4. reorganizar implementaciones Prisma;
5. comprobar y ajustar casos de uso ya agrupados en los tres contextos;
6. actualizar todas las referencias;
7. normalizar únicamente los nombres que cumplan las reglas anteriores;
8. eliminar carpetas vacías creadas por los movimientos.

## Verificación

La reorganización se considerará correcta cuando:

- no existan imports que apunten a rutas movidas o nombres antiguos;
- TypeScript y NestJS compilen correctamente;
- los módulos conserven sus providers y exports;
- las pruebas existentes relacionadas pasen;
- el lint se ejecute en modo de comprobación, sin arreglos automáticos que
  introduzcan cambios ajenos;
- `admin`, `app` y `panelbus` sean visibles como agrupaciones principales en
  cada capa incluida;
- los elementos compartidos o de contextos pendientes permanezcan sin
  duplicación.

## Fuera de alcance

- Crear las estructuras definitivas de `drivers`, `common`, `public`, `shared`
  o `sunat`.
- Cambiar lógica de negocio o endpoints.
- Modificar propiedades, tipos, decoradores o comportamiento interno de DTOs.
- Modificar el esquema o las migraciones de Prisma.
- Reescribir módulos o aplicar arquitectura vertical.
- Corregir problemas preexistentes que no impidan la reorganización.
