<?php

namespace Izumi\Backend\app\Services\Shipping;

/**
 * Simulated shipping (frete) calculator.
 *
 * Deterministic, no external calls: the price depends on the CEP region
 * (first digit), the total weight of the items and the subtotal
 * (free shipping above a configurable threshold, default R$ 199).
 */
final class ShippingCalculator
{
    public const METHOD_PICKUP = 'retirada';
    public const METHOD_ECONOMY = 'pac';
    public const METHOD_EXPRESS = 'expresso';

    private const WEIGHT_PER_UNIT_KG = 0.35;

    /** CEP first digit => (price multiplier, extra business days) */
    private const REGIONS = [
        '0' => ['factor' => 1.00, 'extra_days' => 0], // Grande SP
        '1' => ['factor' => 1.00, 'extra_days' => 0], // RJ / ES
        '2' => ['factor' => 1.10, 'extra_days' => 1], // MG / MS / MT
        '3' => ['factor' => 1.15, 'extra_days' => 1], // BA / SE
        '4' => ['factor' => 1.20, 'extra_days' => 2], // PE / AL / PB / RN
        '5' => ['factor' => 1.25, 'extra_days' => 2], // CE / PI / MA / PA
        '6' => ['factor' => 1.35, 'extra_days' => 3], // Norte (AC..TO)
        '7' => ['factor' => 1.10, 'extra_days' => 1], // DF / GO / DF
        '8' => ['factor' => 1.30, 'extra_days' => 3], // PR / SC / RS
        '9' => ['factor' => 1.30, 'extra_days' => 3], // note: 9 not a real prefix, kept for safety
    ];

    public function __construct(
        private readonly float $freeShippingThreshold = 199.0,
    ) {}

    public static function fromEnv(): self
    {
        return new self(
            freeShippingThreshold: (float) (getenv('SHIPPING_FREE_THRESHOLD') ?: 199.0),
        );
    }

    /**
     * Returns the 8-digit CEP or null when invalid.
     */
    public function normalizeCep(string $cep): ?string
    {
        $digits = preg_replace('/\D/', '', $cep);
        if ($digits === null || strlen($digits) !== 8) {
            return null;
        }
        return $digits;
    }

    /**
     * @param array<int, array{quantity: int}> $items
     * @return array{cep: string, subtotal: float, weight_kg: float, free_shipping_threshold: float, free_shipping_applied: bool, options: array<int, array<string, mixed>>}
     */
    public function quote(string $cep, array $items, float $subtotal): array
    {
        $region = self::REGIONS[$cep[0]] ?? self::REGIONS['0'];
        $factor = $region['factor'];
        $extraDays = $region['extra_days'];

        $units = 0;
        foreach ($items as $item) {
            $units += max(1, (int) ($item['quantity'] ?? 1));
        }
        $weightKg = round($units * self::WEIGHT_PER_UNIT_KG, 2);

        $freeShipping = $subtotal >= $this->freeShippingThreshold;

        $economyBase = 14.90;
        $expressBase = 24.90;
        $excessKg = max(0.0, $weightKg - 1.0);

        $economyPrice = round(($economyBase + $excessKg * 2.50) * $factor, 2);
        $expressPrice = round(($expressBase + $excessKg * 4.00) * $factor, 2);

        if ($freeShipping) {
            $economyPrice = 0.0;
        }

        $economyDays = 5 + $extraDays;
        $expressDays = 2 + $extraDays;

        return [
            'cep' => $cep,
            'subtotal' => round($subtotal, 2),
            'weight_kg' => $weightKg,
            'free_shipping_threshold' => $this->freeShippingThreshold,
            'free_shipping_applied' => $freeShipping,
            'options' => [
                [
                    'id' => self::METHOD_PICKUP,
                    'name' => 'Retirada na lojinha',
                    'price' => 0.0,
                    'prazo_dias' => 1,
                    'prazo_label' => 'pronta em 1 dia útil',
                    'free' => true,
                ],
                [
                    'id' => self::METHOD_ECONOMY,
                    'name' => 'Entrega fofa (econômica)',
                    'price' => $economyPrice,
                    'prazo_dias' => $economyDays,
                    'prazo_label' => $economyDays . '–' . ($economyDays + 4) . ' dias úteis',
                    'free' => $freeShipping,
                ],
                [
                    'id' => self::METHOD_EXPRESS,
                    'name' => 'Entrega rapidinha',
                    'price' => $expressPrice,
                    'prazo_dias' => $expressDays,
                    'prazo_label' => $expressDays . '–' . ($expressDays + 2) . ' dias úteis',
                    'free' => false,
                ],
            ],
        ];
    }

    /**
     * Returns a single shipping option by id, or null when the method is unknown.
     *
     * @param array<int, array{quantity: int}> $items
     * @return array<string, mixed>|null
     */
    public function priceOption(string $cep, string $method, array $items, float $subtotal): ?array
    {
        $quote = $this->quote($cep, $items, $subtotal);

        foreach ($quote['options'] as $option) {
            if ($option['id'] === $method) {
                return $option;
            }
        }

        return null;
    }
}
