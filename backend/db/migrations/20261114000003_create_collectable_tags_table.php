<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateCollectableTagsTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('collectable_tags', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('collectable_id', 'uuid', ['null' => false])
            ->addColumn('tag_id', 'uuid', ['null' => false])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->create();

        $this->execute('ALTER TABLE collectable_tags ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE collectable_tags ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE collectable_tags ADD CONSTRAINT collectable_tags_collectable_id_fkey FOREIGN KEY (collectable_id) REFERENCES collectables(id)');
        $this->execute('ALTER TABLE collectable_tags ADD CONSTRAINT collectable_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES tags(id)');
        $this->execute('CREATE UNIQUE INDEX collectable_tags_unique_idx ON collectable_tags (collectable_id, tag_id)');
        $this->execute('CREATE INDEX collectable_tags_collectable_id_idx ON collectable_tags (collectable_id)');
        $this->execute('CREATE INDEX collectable_tags_tag_id_idx ON collectable_tags (tag_id)');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS collectable_tags_tag_id_idx');
        $this->execute('DROP INDEX IF EXISTS collectable_tags_collectable_id_idx');
        $this->execute('DROP INDEX IF EXISTS collectable_tags_unique_idx');
        $this->execute('DROP TABLE IF EXISTS collectable_tags');
    }
}