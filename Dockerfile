FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --ignore-platform-reqs

FROM node:22-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY vite.config.js ./
COPY resources resources
COPY public public
RUN npm run build

FROM dunglas/frankenphp:1.14.2-php8.4.29-alpine
RUN install-php-extensions opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY . .
COPY --from=vendor /app/vendor vendor
COPY --from=frontend /app/public/build public/build
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache \
    && composer dump-autoload --optimize --no-dev \
    && rm /usr/bin/composer
ENV SERVER_NAME=:8000
EXPOSE 8000
CMD ["sh", "-c", "[ -f .env ] || cp .env.example .env; php artisan key:generate --force --no-interaction >/dev/null 2>&1; php artisan config:cache && php artisan route:cache && php artisan view:cache && exec frankenphp php-server --root public/ --listen :8000"]
