<?php

/**
 * Database Seeder Runner
 *
 * Usage:
 *   php seed.php                    # Run full seed
 *   php seed.php --fresh            # Truncate tables first, then seed
 *   php seed.php --count=50         # Custom counts (future)
 */

require_once __DIR__ . '/vendor/autoload.php';

use Database\Seeders\DatabaseSeeder;
use Izumi\Backend\app\Repositories\Collections\PostgresCollectionsRepository;
use Izumi\Backend\app\Repositories\CollectableLists\PostgresCollectableListsRepository;
use Izumi\Backend\app\Repositories\CollectableListItems\PostgresCollectableListItemsRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\PostgresCollectableVariantsRepository;
use Izumi\Backend\app\Repositories\Collectables\PostgresCollectablesRepository;
use Izumi\Backend\app\Repositories\Impressions\PostgresImpressionsRepository;
use Izumi\Backend\app\Repositories\Shops\PostgresShopsRepository;
use Izumi\Backend\app\Repositories\Tags\PostgresTagsRepository;
use Izumi\Backend\app\Repositories\TempUsers\PostgresTempUsersRepository;
use Izumi\Backend\app\Repositories\UserIdentities\PostgresUserIdentitiesRepository;
use Izumi\Backend\app\Repositories\Users\PostgresUsersRepository;
// use PDO; // Not needed, using \PDO directly

// Parse DATABASE_URL (postgres://user:pass@host:port/db?sslmode=require)
$databaseUrl = getenv('DATABASE_URL') ?: 'postgres://postgres:postgres@localhost:5432/postgres';
$parsed = parse_url($databaseUrl);
$query = [];
if (isset($parsed['query'])) {
    parse_str($parsed['query'], $query);
}
$dsn = sprintf(
    'pgsql:host=%s;port=%d;dbname=%s',
    $parsed['host'],
    $parsed['port'] ?? 5432,
    ltrim($parsed['path'], '/')
);
if (isset($query['sslmode']) && is_string($query['sslmode']) && $query['sslmode'] !== '') {
    $dsn .= ';sslmode=' . $query['sslmode'];
}

$pdo = new \PDO(
    $dsn,
    $parsed['user'] ?? 'postgres',
    $parsed['pass'] ?? 'postgres'
);
$pdo->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);

// Repositories
$usersRepo = new PostgresUsersRepository($pdo);
$identitiesRepo = new PostgresUserIdentitiesRepository($pdo);
$tempUsersRepo = new PostgresTempUsersRepository($pdo);
$shopsRepo = new PostgresShopsRepository($pdo);
$collectionsRepo = new PostgresCollectionsRepository($pdo);
$collectablesRepo = new PostgresCollectablesRepository($pdo);
$variantsRepo = new PostgresCollectableVariantsRepository($pdo);
$tagsRepo = new PostgresTagsRepository($pdo);
$listsRepo = new PostgresCollectableListsRepository($pdo);
$listItemsRepo = new PostgresCollectableListItemsRepository($pdo);
$impressionsRepo = new PostgresImpressionsRepository($pdo);

$seeder = new DatabaseSeeder(
    $usersRepo,
    $identitiesRepo,
    $tempUsersRepo,
    $shopsRepo,
    $collectionsRepo,
    $collectablesRepo,
    $variantsRepo,
    $tagsRepo,
    $listsRepo,
    $listItemsRepo,
    $impressionsRepo,
);

// Handle --fresh flag
if (in_array('--fresh', $argv)) {
    echo "🧹 Truncating tables...\n";
    $tables = [
        'orders',
        'collectable_list_items',
        'collectable_lists',
        'impressions',
        'collectable_tags',
        'collectable_variants',
        'collectables',
        'collections',
        'tags',
        'shops',
        'sessions',
        'user_identities',
        'temp_users',
        'users',
    ];

    foreach ($tables as $table) {
        try {
            $pdo->exec("TRUNCATE TABLE {$table} RESTART IDENTITY CASCADE");
            echo "   Truncated: {$table}\n";
        } catch (\Throwable $e) {
            echo "   Warning: {$table} - " . $e->getMessage() . "\n";
        }
    }
    echo "✅ Tables truncated\n\n";
}

try {
    $seeder->run();
    exit(0);
} catch (\Throwable $e) {
    echo "\n❌ Seeding failed: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString() . "\n";
    exit(1);
}