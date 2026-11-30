<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Impression\Impression;
use Izumi\Backend\app\Models\Impression\Errors\InvalidImpressionRatingError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidImpressionCommentError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidImpressionUserError;
use Izumi\Backend\app\Models\Impression\Errors\InvalidImpressionCollectableError;
use Izumi\Backend\app\Shared\Errors\Error;

final class ImpressionFactory extends Factory
{
    private static array $positiveComments = [
        'Amei! Veio perfeito, embalagem linda com laço e cartão ❤️',
        'Superou expectativas. Qualidade incrível, vale cada centavo.',
        'Chegou rapidinho e muito bem embalado. O adesivo surpresa foi fofo!',
        'Peça linda, exatamente como nas fotos. Recomendo a loja!',
        'Minha primeira compra e fiquei encantada com o carinho no pacote.',
        'Qualidade premium, pintura perfeita. Já virei cliente fiel!',
        'Veio com certificado de autenticidade e tudo. Top demais!',
        'O unboxing foi uma experiência à parte. Parabéns ao vendedor!',
    ];

    private static array $neutralComments = [
        'Produto bonito, mas demorou um pouco pra chegar.',
        'Bom, mas a caixa veio um pouco amassada (culpa dos correios).',
        'Gostei, só achei o preço um pouco salgado pro tamanho.',
        'OK, atende ao que promete. Embalagem padrão.',
    ];

    private static array $negativeComments = [
        'Veio com uma pequena mancha na pintura. Vendedor resolveu na troca.',
        'Tamanho menor do que eu imaginava pela foto.',
        'Demorou muito pra postar. Produto bom mas experiência ruim.',
    ];

    public static function make(array $attributes = []): Impression
    {
        $userId = $attributes['user_id'] ?? self::faker()->uuid();
        $collectableId = $attributes['collectable_id'] ?? self::faker()->uuid();

        $rating = $attributes['rating'] ?? self::faker()->numberBetween(1, 5);

        // Weighted comment based on rating
        if ($rating >= 4) {
            $comment = $attributes['comment'] ?? self::faker()->optional(0.8)->randomElement(self::$positiveComments);
        } elseif ($rating === 3) {
            $comment = $attributes['comment'] ?? self::faker()->optional(0.6)->randomElement(self::$neutralComments);
        } else {
            $comment = $attributes['comment'] ?? self::faker()->optional(0.4)->randomElement(self::$negativeComments);
        }

        $impression = Impression::create([
            'user_id' => $userId,
            'collectable_id' => $collectableId,
            'rating' => $rating,
            'content' => $comment,
        ]);

        if (is_array($impression)) {
            $errors = array_map(fn (Error $e) => $e->message, $impression);
            throw new \RuntimeException('Failed to create Impression: ' . implode(', ', $errors));
        }

        return $impression;
    }

    /**
     * Create multiple impressions for a collectable from different users.
     *
     * @param list<string> $userIds
     * @return list<Impression>
     */
    public static function makeForCollectable(string $collectableId, array $userIds): array
    {
        $impressions = [];
        foreach ($userIds as $userId) {
            $impressions[] = self::make([
                'user_id' => $userId,
                'collectable_id' => $collectableId,
            ]);
        }
        return $impressions;
    }
}