#!/bin/sh
# Entrypoint for the Render deployment.
#
# Render injects $PORT (default 10000) and expects the container to listen on
# it. Migrations run on every boot — Phinx is idempotent, so this is safe.
set -e

PORT="${PORT:-10000}"
export PORT

sed "s/__PORT__/${PORT}/g" /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    echo "==> Applying database migrations"
    php vendor/bin/phinx migrate -c phinx.php -e production
    echo "==> Migrations applied"
fi

php-fpm -D

exec nginx -g 'daemon off;'
