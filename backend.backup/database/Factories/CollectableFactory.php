<?php

declare(strict_types=1);

namespace Database\Factories;

use Izumi\Backend\app\Models\Collectable\Collectable;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidCollectableNameError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidCollectableDescriptionError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidCollectableImagesError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidCollectablePriceError;
use Izumi\Backend\app\Models\Collectable\Errors\InvalidCollectableShopError;
use Izumi\Backend\app\Shared\Errors\Error;

final class CollectableFactory extends Factory
{
    private static array $collectableNames = [
        'Labubu Boneco Vinil', 'Sonny Angel Coelho', 'Molly Boneca Articulada',
        'Dimoo Plush Fofinho', 'Skullpanda Estrela', 'The Monsters Labubu',
        'Hirari Boneca Gótica', 'Pucky Unicórnio', 'Crybaby Lágrimas',
        'Hacipupu Espacial', 'Space Molly Astronauta', 'Dimoo Natalino',
        'Labubu Halloween', 'Sonny Angel Frutas', 'Molly Vestido Floral',
        'Skullpanda Cyberpunk', 'The Monsters Fantasma', 'Hirari Vampira',
        'Pucky Arco-íris', 'Crybaby Chuva',
        'Labubu Pastel', 'Sonny Angel Natal', 'Molly Verão', 'Dimoo Outono',
        'Skullpanda Primavera', 'The Monsters Inverno', 'Hirari Lua', 'Pucky Sol',
        'Crybaby Estrelas', 'Hacipupu Galáxia', 'Space Molly Marte', 'Labubu Vênus',
        'Sonny Angel Júpiter', 'Molly Saturno', 'Dimoo Netuno', 'Skullpanda Urano',
        'The Monsters Plutão', 'Hirari Cometa', 'Pucky Asteroide', 'Crybaby Meteoro',
        'Hacipupu Nebulosa', 'Space Molly Buraco Negro', 'Labubu Supernova', 'Sonny Angel Quasar',
        'Molly Pulsar', 'Dimoo Magnetar', 'Skullpanda Galáxia Andrômeda', 'The Monsters Via Láctea',
    ];

    private static array $conditions = ['novo', 'como_novo', 'bom', 'regular'];
    private static array $editions = ['standard', 'chase', 'limited', 'exclusive', null];
    private static array $gradings = ['gem_mint', 'mint', 'near_mint', 'excellent', 'good', null];

    public static function make(array $attributes = []): Collectable
    {
        $shopId = $attributes['shop_id'] ?? self::faker()->uuid();
        $collectionId = $attributes['collection_id'] ?? null;

        $name = $attributes['name'] ?? self::faker()->randomElement(self::$collectableNames);
        $description = $attributes['description'] ?? self::faker()->paragraph(3);

        // Generate 1-4 images
        $imageCount = $attributes['images_count'] ?? self::faker()->numberBetween(1, 4);
        $images = [];
        for ($i = 0; $i < $imageCount; $i++) {
            $images[] = 'https://picsum.photos/seed/' . self::faker()->uuid() . '/800/800.jpg';
        }

        $price = $attributes['price'] ?? self::faker()->randomFloat(2, 29.90, 1999.90);

        $collectable = Collectable::create([
            'shop_id' => $shopId,
            'collection_id' => $collectionId,
            'name' => $name,
            'description' => $description,
            'images' => $images,
            'price' => $price,
        ]);

        if (is_array($collectable)) {
            $errors = array_map(fn (Error $e) => $e->message, $collectable);
            throw new \RuntimeException('Failed to create Collectable: ' . implode(', ', $errors));
        }

        return $collectable;
    }

    /**
     * Create multiple collectables for a shop.
     *
     * @return list<Collectable>
     */
    public static function makeForShop(string $shopId, int $count = 5, ?string $collectionId = null): array
    {
        $collectables = [];
        for ($i = 0; $i < $count; $i++) {
            $collectables[] = self::make([
                'shop_id' => $shopId,
                'collection_id' => $collectionId,
            ]);
        }
        return $collectables;
    }
}