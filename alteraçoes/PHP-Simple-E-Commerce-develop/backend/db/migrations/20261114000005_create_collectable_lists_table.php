<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateCollectableListsTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('collectable_lists', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('user_id', 'uuid', ['null' => false])
            ->addColumn('type', 'string', ['limit' => 20, 'null' => false])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE collectable_lists ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE collectable_lists ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE collectable_lists ADD CONSTRAINT collectable_lists_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)');
        $this->execute("ALTER TABLE collectable_lists ADD CONSTRAINT collectable_lists_type_check CHECK (type IN ('cart', 'wishlist'))");
        $this->execute('CREATE UNIQUE INDEX collectable_lists_user_type_idx ON collectable_lists (user_id, type) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS collectable_lists_user_type_idx');
        $this->execute('DROP TABLE IF EXISTS collectable_lists');
    }
}