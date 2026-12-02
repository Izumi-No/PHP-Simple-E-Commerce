<?php

$databaseUrl = getenv("DATABASE_URL") ?: "postgres://postgres:postgres@localhost:5432/postgres";
$parsedUrl = parse_url($databaseUrl);

/**
 * Managed Postgres (Neon, Render, RDS, Supabase...) exposes SSL through the
 * connection string query, e.g. `?sslmode=require`. Phinx builds its own DSN
 * and has no sslmode option, so we hand the value to libpq through the
 * standard PGSSLMODE environment variable.
 */
$query = [];
if (isset($parsedUrl['query'])) {
    parse_str($parsedUrl['query'], $query);
}

$sslMode = $query['sslmode'] ?? null;
if (is_string($sslMode) && $sslMode !== '') {
    putenv('PGSSLMODE=' . $sslMode);
    $_ENV['PGSSLMODE'] = $sslMode;
}

return [
    "paths" => [
        "migrations" => "%%PHINX_CONFIG_DIR%%/db/migrations",
        "seeds" => "%%PHINX_CONFIG_DIR%%/db/seeds",
    ],
    "environments" => [
        "default_migration_table" => "phinxlog",
        "default_environment" => "development",
        "production" => [
            "adapter" => "pgsql",
            "host" => $parsedUrl["host"] ?? "localhost",
            "name" => ltrim($parsedUrl["path"] ?? "", "/"),
            "user" => $parsedUrl["user"] ?? "postgres",
            "pass" => $parsedUrl["pass"] ?? "postgres",
            "port" => $parsedUrl["port"] ?? "5432",
            "charset" => "utf8",
        ],
        "development" => [
            "adapter" => "pgsql",
            "host" => $parsedUrl["host"] ?? "localhost",
            "name" => ltrim($parsedUrl["path"] ?? "", "/"),
            "user" => $parsedUrl["user"] ?? "postgres",
            "pass" => $parsedUrl["pass"] ?? "postgres",
            "port" => $parsedUrl["port"] ?? "5432",
            "charset" => "utf8",
        ],
        "testing" => [
            "adapter" => "pgsql",
            "host" => $parsedUrl["host"] ?? "localhost",
            "name" => ltrim($parsedUrl["path"] ?? "", "/"),
            "user" => $parsedUrl["user"] ?? "postgres",
            "pass" => $parsedUrl["pass"] ?? "postgres",
            "port" => $parsedUrl["port"] ?? "5432",
            "charset" => "utf8",
        ],
    ],
    "version_order" => "creation",
];
