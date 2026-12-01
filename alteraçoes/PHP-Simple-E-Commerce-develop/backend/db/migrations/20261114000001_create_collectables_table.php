<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateCollectablesTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('collectables', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('shop_id', 'uuid', ['null' => false])
            ->addColumn('collection_id', 'uuid', ['null' => true])
            ->addColumn('name', 'string', ['limit' => 255, 'null' => false])
            ->addColumn('description', 'text', ['null' => false])
            ->addColumn('images', 'jsonb', ['null' => false, 'default' => '[]'])
            ->addColumn('price', 'decimal', ['precision' => 10, 'scale' => 2, 'null' => false])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE collectables ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE collectables ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE collectables ADD CONSTRAINT collectables_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)');
        $this->execute('ALTER TABLE collectables ADD CONSTRAINT collectables_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES collections(id)');
        $this->execute('CREATE INDEX collectables_shop_id_idx ON collectables (shop_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX collectables_collection_id_idx ON collectables (collection_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX collectables_name_idx ON collectables (name) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS collectables_name_idx');
        $this->execute('DROP INDEX IF EXISTS collectables_collection_id_idx');
        $this->execute('DROP INDEX IF EXISTS collectables_shop_id_idx');
        $this->execute('DROP TABLE IF EXISTS collectables');
    }
}