<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateCollectionsTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('collections', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('name', 'string', ['limit' => 255, 'null' => false])
            ->addColumn('description', 'text', ['null' => true])
            ->addColumn('image_url', 'string', ['limit' => 2048, 'null' => true])
            ->addColumn('franchise', 'string', ['limit' => 255, 'null' => true])
            ->addColumn('release_date', 'date', ['null' => true])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE collections ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE collections ADD PRIMARY KEY (id)');
        $this->execute('CREATE INDEX collections_franchise_idx ON collections (franchise) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS collections_franchise_idx');
        $this->execute('DROP TABLE IF EXISTS collections');
    }
}