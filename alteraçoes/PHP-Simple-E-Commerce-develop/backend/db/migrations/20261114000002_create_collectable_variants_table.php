<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateCollectableVariantsTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('collectable_variants', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('collectable_id', 'uuid', ['null' => false])
            ->addColumn('name', 'string', ['limit' => 255, 'null' => false])
            ->addColumn('condition', 'string', ['limit' => 50, 'null' => false])
            ->addColumn('edition', 'string', ['limit' => 100, 'null' => true])
            ->addColumn('grading', 'string', ['limit' => 100, 'null' => true])
            ->addColumn('price_override', 'decimal', ['precision' => 10, 'scale' => 2, 'null' => true])
            ->addColumn('quantity', 'integer', ['null' => false, 'default' => 0])
            ->addColumn('image_url', 'string', ['limit' => 2048, 'null' => true])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE collectable_variants ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE collectable_variants ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE collectable_variants ADD CONSTRAINT collectable_variants_collectable_id_fkey FOREIGN KEY (collectable_id) REFERENCES collectables(id)');
        $this->execute('CREATE INDEX collectable_variants_collectable_id_idx ON collectable_variants (collectable_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX collectable_variants_condition_idx ON collectable_variants (condition) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS collectable_variants_condition_idx');
        $this->execute('DROP INDEX IF EXISTS collectable_variants_collectable_id_idx');
        $this->execute('DROP TABLE IF EXISTS collectable_variants');
    }
}