<?php

namespace Izumi\Backend\app\Services\Shipping;

/**
 * Address lookup by CEP (postal code).
 *
 * Uses the public ViaCEP API (https://viacep.com.br). The lookup is a
 * convenience: when it is unavailable the checkout still works, the customer
 * just fills the address fields manually.
 */
final class CepLookup
{
    public const DEFAULT_BASE_URL = 'https://viacep.com.br/ws';

    /** @var array<string, array{street: string, neighborhood: string, city: string, state: string, complement: ?string}|null> */
    private static array $cache = [];

    public function __construct(
        private readonly string $baseUrl = self::DEFAULT_BASE_URL,
        private readonly int $timeoutSeconds = 5,
    ) {}

    public static function fromEnv(): self
    {
        return new self(
            baseUrl: rtrim((string) (getenv('CEP_LOOKUP_BASE_URL') ?: self::DEFAULT_BASE_URL), '/'),
            timeoutSeconds: (int) (getenv('CEP_LOOKUP_TIMEOUT_SECONDS') ?: 5),
        );
    }

    /**
     * @return array{street: string, neighborhood: string, city: string, state: string, complement: ?string}|null
     */
    public function lookup(string $cep): ?array
    {
        $digits = preg_replace('/\D/', '', $cep) ?? '';

        if (strlen($digits) !== 8) {
            return null;
        }

        if (array_key_exists($digits, self::$cache)) {
            return self::$cache[$digits];
        }

        $address = $this->request($digits);

        self::$cache[$digits] = $address;

        return $address;
    }

    /**
     * @return array{street: string, neighborhood: string, city: string, state: string, complement: ?string}|null
     */
    private function request(string $digits): ?array
    {
        $url = sprintf('%s/%s/json/', $this->baseUrl, $digits);

        $ch = curl_init($url);
        if ($ch === false) {
            return null;
        }

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeoutSeconds,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_USERAGENT => 'Doceiro/1.0',
        ]);

        $raw = curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $curlError = curl_error($ch);

        if ($raw === false || $status >= 400 || $curlError !== '') {
            return null;
        }

        /** @var mixed $decoded */
        $decoded = json_decode((string) $raw, true);

        if (!is_array($decoded)) {
            return null;
        }

        return $this->parse($decoded);
    }

    /**
     * @param array<mixed> $decoded
     * @return array{street: string, neighborhood: string, city: string, state: string, complement: ?string}|null
     */
    public function parse(array $decoded): ?array
    {
        if (($decoded['erro'] ?? false) === true) {
            return null;
        }

        $street = trim((string) ($decoded['logradouro'] ?? ''));
        $neighborhood = trim((string) ($decoded['bairro'] ?? ''));
        $city = trim((string) ($decoded['localidade'] ?? ''));
        $state = strtoupper(trim((string) ($decoded['uf'] ?? '')));
        $complement = trim((string) ($decoded['complemento'] ?? ''));

        if ($street === '' && $neighborhood === '' && $city === '') {
            return null;
        }

        return [
            'street' => $street,
            'neighborhood' => $neighborhood,
            'city' => $city,
            'state' => $state,
            'complement' => $complement !== '' ? $complement : null,
        ];
    }
}
