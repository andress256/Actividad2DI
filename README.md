# LogiTrack Express · Recepción de paquetes

Interfaz móvil/tablet para que los operarios de almacén reciban, inspeccionen y clasifiquen
paquetes en la cinta transportadora. Actividad 2 de Desarrollo de Interfaces (0488), 2º DAM.

**Stack:** Ionic 9 · Angular 22 (Standalone Components, Signals) · TypeScript estricto ·
Vitest · Playwright · Docker · LocalStack (S3) · GitHub Actions · Vercel.

## Estructura

```
src/app/
├── models/package.model.ts          # WarehousePackage y tipos asociados (Model)
├── services/package.service.ts      # Estado con signals inmutables (fuente de verdad)
├── components/package-card/         # Componente presentacional reutilizable (input/output)
└── home/                            # Página contenedora (ViewModel + vista declarativa)
```

## Desarrollo

```bash
npm ci
ionic serve            # o npm start → http://localhost:4200
npm run lint           # ESLint + Prettier
npm run test:unit      # Vitest
npm run test:e2e       # Playwright (viewport Pixel 7)
npm run build          # salida en www/
```

## Despliegue local con Docker + AWS emulado

```bash
docker compose up --build -d
```

| Servicio     | Qué hace                                               | URL                                                                  |
| ------------ | ------------------------------------------------------ | -------------------------------------------------------------------- |
| `web`        | Imagen multi-stage (Node → Nginx) con la app compilada | http://localhost:8080                                                |
| `localstack` | Emulador de AWS (S3), versión 4.12                     | http://localhost:4566                                                |
| `s3-deploy`  | Crea el bucket, activa web estática y sube `www/`      | http://logitrack-express.s3-website.localhost.localstack.cloud:4566/ |

## CI/CD

`.github/workflows/ci-cd.yml` se ejecuta en cada push y pull request a `main`:

1. **ci**: `npm ci` → lint → tests unitarios → build → tests e2e → artefacto `www`.
2. **docker-localstack**: construye la imagen, hace un smoke test del contenedor y despliega
   la build en un bucket S3 de LocalStack, comprobando que el sitio responde.

El despliegue a producción lo hace Vercel desde su integración con GitHub (`vercel.json`).
