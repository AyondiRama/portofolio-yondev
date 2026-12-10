# Stage 1: Build Frontend Static Assets
FROM node:22-alpine AS frontend-builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --ignore-scripts

COPY resources/ ./resources/
COPY vite.config.ts tsconfig.json ./
RUN NODE_OPTIONS="--max-old-space-size=384" npm run build

# Stage 2: Install Production PHP Dependencies
FROM composer:2 AS vendor-builder
WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# Stage 3: Thin FrankenPHP Runtime (Tuned for Render Free 512MB RAM)
FROM dunglas/frankenphp:1-php8.5-alpine AS production

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && install-php-extensions \
        pdo_pgsql \
        pgsql \
        mbstring \
        openssl \
        gd \
        intl \
        zip \
        opcache

COPY docker/php/99-production.ini /usr/local/etc/php/conf.d/99-production.ini
COPY docker/frankenphp/Caddyfile /etc/frankenphp/Caddyfile

WORKDIR /app

COPY --chown=www-data:www-data . /app
COPY --from=vendor-builder --chown=www-data:www-data /app/vendor /app/vendor
COPY --from=frontend-builder --chown=www-data:www-data /app/public/build /app/public/build

RUN rm -f /app/public/hot \
    && mkdir -p \
        /app/storage/app/private \
        /app/storage/app/public \
        /app/storage/framework/cache/data \
        /app/storage/framework/sessions \
        /app/storage/framework/views \
        /app/storage/logs \
        /app/bootstrap/cache \
    && php artisan storage:link || true \
    && chown -R www-data:www-data /app/storage /app/bootstrap/cache

ENV PORT=8080 \
    GOMEMLIMIT=384MiB

EXPOSE 8080

CMD ["sh", "-c", "(php artisan migrate --force || (sleep 3 && php artisan migrate --force)) && php artisan optimize && exec frankenphp run --config /etc/frankenphp/Caddyfile"]
