# GLOBALCID — Monorepo PNPM

Estructura migrada desde los tres ZIP originales, **sin combinar las tres aplicaciones en un mismo proceso ni origen**.

```text
globalcid/
├── apps/
│   ├── backend/       NestJS + Prisma
│   ├── panel-admin/   React + Vite
│   └── panel-bus/     React + Vite
├── packages/          Espacio para contratos compartidos
├── package.json
└── pnpm-workspace.yaml
```

## Preparación

- Node.js >=22.12, PNPM 10.33.0.
- Restaurar las variables necesarias desde un gestor de secretos o un `.env` local en cada app (nunca subir al repositorio). Hay un `apps/backend/.env.example` orientativo.
- Configurar Postgres, Redis, S3/MinIO y demás servicios externos usados por el backend.
- `corepack enable` (o instalar PNPM 10.33.0) y luego `pnpm install` **desde la raíz**. Este comando genera el `pnpm-lock.yaml` único: no se adjunta uno inventado sin resolver dependencias.
- `pnpm prisma:generate` y aplicar migraciones cuando corresponda.

## Comandos desde la raíz

```bash
pnpm dev            # backend y dos paneles en paralelo
pnpm build          # build de las tres aplicaciones
pnpm start:prod     # inicia SOLO NestJS compilado
pnpm test:admin
pnpm test:backend
```

Puertos de desarrollo: backend en 3000 por defecto (`PORT` configurable); admin en `5173`; bus en `5174`. Las URLs de backend consumidas por cada frontend se configuran por sus variables de entorno existentes.

## Despliegue aislado

Este repositorio **NO** incrusta los paneles dentro de NestJS. Cada proyecto se puede desplegar de forma independiente detrás de un proxy / CDN, idealmente bajo orígenes distintos para aislar sesiones, almacenamiento del navegador y consecuencias de XSS. Usar subdominios es opcional pero recomendado para ese aislamiento. Un monorepo no obliga a usar el mismo dominio.

`pnpm build` construye artefactos; **no inicia** los tres servicios en producción. `pnpm start:prod` inicia solo el backend; desplegar las carpetas `dist/` de Vite en servidores estáticos para admin y bus.

## Advertencias

- Se excluyeron `.env` reales, llaves/service accounts, datos subidos, logs, `coverage`, carpetas temporales y lockfiles particulares del ZIP de distribución. No cambia secretos originales ni revoca los expuestos: **rotarlos**.
- Los errores conocidos de código (por ejemplo `BusesPage copy.tsx`, SVG sin sanitizar y endpoints sensibles) **no se corrigieron** en esta migración de estructura.
- No se pudieron instalar dependencias ni ejecutar builds en este entorno porque PNPM no estaba disponible en caché y el registro externo no respondió. Verificar con `pnpm install`, `pnpm build` y las pruebas en tu entorno/CI.
- Los archivos `docker-compose.yml` existentes requieren revisión de rutas antes de reutilizarse: no se activan automáticamente aquí.
