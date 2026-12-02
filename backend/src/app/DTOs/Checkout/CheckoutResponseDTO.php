<?php

namespace Izumi\Backend\app\DTOs\Checkout;

use Izumi\Backend\app\Shared\Attributes\ApiProperty;
use Izumi\Backend\app\Shared\DTO;

final readonly class CheckoutResponseDTO extends DTO
{
    public function __construct(
        #[ApiProperty(description: 'ID do pedido', example: 'uuid')]
        public string $id,

        #[ApiProperty(description: 'Status do pedido', example: 'pending')]
        public string $status,

        #[ApiProperty(description: 'Subtotal em BRL', example: 189.9)]
        public float $subtotal,

        #[ApiProperty(description: 'Preço do frete em BRL', example: 16.39)]
        public float $shipping_price,

        #[ApiProperty(description: 'Total em BRL', example: 206.29)]
        public float $total,

        #[ApiProperty(description: 'Moeda', example: 'BRL')]
        public string $currency,

        #[ApiProperty(description: 'Itens do pedido (snapshot)')]
        public array $items,

        #[ApiProperty(description: 'Dados do cliente (snapshot)')]
        public array $customer,

        #[ApiProperty(description: 'Entrega selecionada (snapshot)')]
        public array $shipping,

        #[ApiProperty(description: 'Pagamento no provedor', example: ['provider' => 'abacatepay', 'id' => 'pix_char_...', 'status' => 'PENDING'])]
        public ?array $payment,

        #[ApiProperty(description: 'QR Code PIX (brCode / brCodeBase64)', example: ['id' => 'pix_char_...', 'br_code' => '000201...', 'br_code_base64' => 'data:image/png;base64,...', 'expires_at' => '2026-12-02T20:10:30Z', 'amount' => 20629, 'status' => 'PENDING'])]
        public ?array $pix,

        #[ApiProperty(description: 'Quando o pagamento foi confirmado', example: '2026-12-02 20:15:00')]
        public ?string $paid_at,
    ) {}
}
