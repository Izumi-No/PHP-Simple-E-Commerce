<?php

$databaseUrl = getenv("DATABASE_URL") ?: "postgres://postgres:postgres@localhost:5432/postgres";
$parsedUrl = parse_url($databaseUrl);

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
