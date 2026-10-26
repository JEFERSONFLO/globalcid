# Diseño: listado paginado de Verificación de Conductores

## Objetivo

Corregir la pantalla **Verificación de Conductores** para consumir correctamente
la respuesta paginada de `driver/admin/all`, mostrar los conductores recibidos y
usar la paginación existente de `DataTable`.

## Contrato de datos

El endpoint devuelve:

```ts
{
  data: Driver[];
  meta: Meta;
}
```

Se reutilizará `Meta` desde `src/interfaces/Meta.interface.ts`:

```ts
export interface Meta {
  total: number;
  page: number;
  limit: number;
  lastPage: number;
}
```

No se creará una segunda interfaz de metadatos.

## Flujo

1. La pantalla mantiene `page`, `limit`, `search` y `status`.
2. El hook incorpora esos filtros en su `queryKey` y solicita la página
   correspondiente.
3. El servicio envía los filtros como parámetros de consulta y devuelve
   `{ data, meta }`.
4. La pantalla entrega `data`, `meta`, `page`, `limit` y los callbacks de cambio
   al `DataTable` existente.
5. Al cambiar búsqueda, estado o límite, la página vuelve a `1`.
6. La URL conserva búsqueda, estado, página y límite para que la vista sea
   reproducible al recargar o navegar.

La búsqueda y el filtro de estado serán responsabilidad del backend para que los
resultados y `meta.total` representen el conjunto completo, no solamente la
página cargada.

## Manejo de estados

- Mientras se consulta, `DataTable` muestra sus filas de carga.
- Si el endpoint responde con una página vacía, se muestra el estado vacío
  existente.
- Si la consulta falla, se muestra una alerta con opción de reintento sin borrar
  filtros ni paginación.
- La consulta de detalles y las mutaciones de validación mantienen sus contratos
  actuales.

## Pruebas y validación

- Una prueba de contrato verificará la construcción de los parámetros
  `page`, `limit`, `search` y `status`.
- La misma prueba fijará el tipo de respuesta paginada mediante el contrato
  compartido por servicio, hook y pantalla.
- Se ejecutarán las pruebas del proyecto, lint y build para detectar regresiones
  de comportamiento y tipado.

## Alcance

El cambio se limita al listado de Verificación de Conductores y a sus contratos,
servicio, hook y pantalla. No modifica `DataTable`, la interfaz compartida
`Meta`, otros listados ni el flujo de aprobación o rechazo de conductores.
