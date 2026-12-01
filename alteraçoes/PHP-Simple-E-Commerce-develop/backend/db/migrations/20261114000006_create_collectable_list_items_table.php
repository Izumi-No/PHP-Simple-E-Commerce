<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateCollectableListItemsTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('collectable_list_items', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('list_id', 'uuid', ['null' => false])
            ->addColumn('collectable_id', 'uuid', ['null' => false])
            ->addColumn('variant_id', 'uuid', ['null' => true])
            ->addColumn('quantity', 'integer', ['null' => false, 'default' => 1])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE collectable_list_items ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE collectable_list_items ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE collectable_list_items ADD CONSTRAINT collectable_list_items_list_id_fkey FOREIGN KEY (list_id) REFERENCES collectable_lists(id)');
        $this->execute('ALTER TABLE collectable_list_items ADD CONSTRAINT collectable_list_items_collectable_id_fkey FOREIGN KEY (collectable_id) REFERENCES collectables(id)');
        $this->execute('ALTER TABLE collectable_list_items ADD CONSTRAINT collectable_list_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES collectable_variants(id)');
        $this->execute('CREATE UNIQUE INDEX collectable_list_items_list_collectable_variant_idx ON collectable_list_items (list_id, collectable_id, variant_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX collectable_list_items_list_id_idx ON collectable_list_items (list_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX collectable_list_items_collectable_id_idx ON collectable_list_items (collectable_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX collectable_list_items_variant_id_idx ON collectable_list_items (variant_id) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS collectable_list_items_variant_id_idx');
        $this->execute('DROP INDEX IF EXISTS collectable_list_items_collectable_id_idx');
        $this->execute('DROP INDEX IF EXISTS collectable_list_items_list_id_idx');
        $this->execute('DROP INDEX IF EXISTS collectable_list_items_list_collectable_variant_idx');
        $this->execute('DROP TABLE IF EXISTS collectable_list_items');
    }
}