# ---------- Etapa 1: compilación de la app Ionic/Angular ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---------- Etapa 2: despliegue en S3 emulado (LocalStack) ----------
FROM amazon/aws-cli:2.27.0 AS s3-deploy
COPY --from=build /app/www /www
COPY docker/deploy-s3.sh /deploy-s3.sh
ENTRYPOINT ["sh", "/deploy-s3.sh"]

# ---------- Etapa 3: imagen final servida con Nginx ----------
FROM nginx:1.29-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/www /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
