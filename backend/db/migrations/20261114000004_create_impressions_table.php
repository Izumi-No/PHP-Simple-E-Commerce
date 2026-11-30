<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateImpressionsTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('impressions', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('user_id', 'uuid', ['null' => false])
            ->addColumn('collectable_id', 'uuid', ['null' => false])
            ->addColumn('rating', 'integer', ['null' => false, 'limit' => 2])
            ->addColumn('content', 'text', ['null' => true])
            ->addColumn('images', 'jsonb', ['null' => false, 'default' => '[]'])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE impressions ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE impressions ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE impressions ADD CONSTRAINT impressions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)');
        $this->execute('ALTER TABLE impressions ADD CONSTRAINT impressions_collectable_id_fkey FOREIGN KEY (collectable_id) REFERENCES collectables(id)');
        $this->execute('CREATE UNIQUE INDEX impressions_user_collectable_idx ON impressions (user_id, collectable_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX impressions_collectable_id_idx ON impressions (collectable_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX impressions_user_id_idx ON impressions (user_id) WHERE deleted_at IS NULL');
        $this->execute("ALTER TABLE impressions ADD CONSTRAINT impressions_rating_check CHECK (rating >= 1 AND rating <= 5)");
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS impressions_user_id_idx');
        $this->execute('DROP INDEX IF EXISTS impressions_collectable_id_idx');
        $this->execute('DROP INDEX IF EXISTS impressions_user_collectable_idx');
        $this->execute('DROP TABLE IF EXISTS impressions');
    }
}