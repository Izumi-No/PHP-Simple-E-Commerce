<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateOrdersTable extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('CREATE EXTENSION IF NOT EXISTS pgcrypto');

        $this
            ->table('orders', ['id' => false])
            ->addColumn('id', 'uuid', ['null' => false])
            ->addColumn('user_id', 'uuid', ['null' => false])
            ->addColumn('status', 'string', ['limit' => 20, 'null' => false, 'default' => 'pending'])
            ->addColumn('items', 'jsonb', ['null' => false, 'default' => '[]'])
            ->addColumn('customer', 'jsonb', ['null' => false, 'default' => '{}'])
            ->addColumn('shipping', 'jsonb', ['null' => false, 'default' => '{}'])
            ->addColumn('subtotal', 'decimal', ['precision' => 10, 'scale' => 2, 'null' => false, 'default' => 0])
            ->addColumn('shipping_price', 'decimal', ['precision' => 10, 'scale' => 2, 'null' => false, 'default' => 0])
            ->addColumn('total', 'decimal', ['precision' => 10, 'scale' => 2, 'null' => false, 'default' => 0])
            ->addColumn('currency', 'string', ['limit' => 3, 'null' => false, 'default' => 'BRL'])
            ->addColumn('payment_provider', 'string', ['limit' => 32, 'null' => false, 'default' => 'abacatepay'])
            ->addColumn('payment_id', 'string', ['limit' => 64, 'null' => true])
            ->addColumn('payment_status', 'string', ['limit' => 32, 'null' => true])
            ->addColumn('pix_br_code', 'text', ['null' => true])
            ->addColumn('pix_br_code_base64', 'text', ['null' => true])
            ->addColumn('pix_expires_at', 'timestamp', ['null' => true])
            ->addColumn('paid_at', 'timestamp', ['null' => true])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP', 'null' => false])
            ->addColumn('deleted_at', 'timestamp', ['null' => true])
            ->create();

        $this->execute('ALTER TABLE orders ALTER COLUMN id SET DEFAULT gen_random_uuid()');
        $this->execute('ALTER TABLE orders ADD PRIMARY KEY (id)');
        $this->execute('ALTER TABLE orders ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)');
        $this->execute("ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('pending', 'paid', 'expired', 'cancelled'))");
        $this->execute('CREATE INDEX orders_user_id_idx ON orders (user_id) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX orders_status_idx ON orders (status) WHERE deleted_at IS NULL');
        $this->execute('CREATE INDEX orders_payment_id_idx ON orders (payment_id) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        $this->execute('DROP INDEX IF EXISTS orders_payment_id_idx');
        $this->execute('DROP INDEX IF EXISTS orders_status_idx');
        $this->execute('DROP INDEX IF EXISTS orders_user_id_idx');
        $this->execute('DROP TABLE IF EXISTS orders');
    }
}
