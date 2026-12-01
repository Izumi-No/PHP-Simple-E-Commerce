<?php

declare(strict_types=1);

namespace Database\Seeders;

use Database\Factories\CollectionFactory;
use Database\Factories\CollectableFactory;
use Database\Factories\CollectableListFactory;
use Database\Factories\CollectableListItemFactory;
use Database\Factories\CollectableVariantFactory;
use Database\Factories\Factory;
use Database\Factories\ImpressionFactory;
use Database\Factories\ShopFactory;
use Database\Factories\TagFactory;
use Database\Factories\TempUserFactory;
use Database\Factories\UserFactory;
use Database\Factories\UserIdentityFactory;
use Izumi\Backend\app\Models\Auth\User;
use Izumi\Backend\app\Models\Auth\UserIdentity;
use Izumi\Backend\app\Models\Collection\Collection;
use Izumi\Backend\app\Models\Collectable\Collectable;
use Izumi\Backend\app\Models\CollectableList\CollectableList;
use Izumi\Backend\app\Models\CollectableVariant\CollectableVariant;
use Izumi\Backend\app\Models\Shop\Shop;
use Izumi\Backend\app\Repositories\Collections\ICollectionsRepository;
use Izumi\Backend\app\Repositories\CollectableLists\ICollectableListsRepository;
use Izumi\Backend\app\Repositories\CollectableListItems\ICollectableListItemsRepository;
use Izumi\Backend\app\Repositories\CollectableVariants\ICollectableVariantsRepository;
use Izumi\Backend\app\Repositories\Collectables\ICollectablesRepository;
use Izumi\Backend\app\Repositories\Impressions\IImpressionsRepository;
use Izumi\Backend\app\Repositories\Shops\IShopsRepository;
use Izumi\Backend\app\Repositories\Tags\ITagsRepository;
use Izumi\Backend\app\Repositories\TempUsers\ITempUsersRepository;
use Izumi\Backend\app\Repositories\UserIdentities\IUserIdentitiesRepository;
use Izumi\Backend\app\Repositories\Users\IUsersRepository;
use PDO;

final class DatabaseSeeder
{
    public function __construct(
        private readonly IUsersRepository $users,
        private readonly IUserIdentitiesRepository $identities,
        private readonly ITempUsersRepository $tempUsers,
        private readonly IShopsRepository $shops,
        private readonly ICollectionsRepository $collections,
        private readonly ICollectablesRepository $collectables,
        private readonly ICollectableVariantsRepository $variants,
        private readonly ITagsRepository $tags,
        private readonly ICollectableListsRepository $lists,
        private readonly ICollectableListItemsRepository $listItems,
        private readonly IImpressionsRepository $impressions,
    ) {}

    /**
     * Run all seeders in the correct order (respecting FK constraints).
     *
     * @return array{users: list<User>, shops: list<Shop>, collections: list<Collection>, collectables: list<Collectable>, variants: list<CollectableVariant>}
     */
    public function run(): array
    {
        echo "🌱 Starting database seeding...\n";

        // 1. Create users (buyers + sellers)
        echo "  👥 Creating users...\n";
        $users = $this->seedUsers();
        echo "     Created {$users['count']} users\n";

        // 2. Create shops for sellers
        echo "  🏪 Creating shops...\n";
        $shops = $this->seedShops($users['sellers']);
        echo "     Created {$shops['count']} shops\n";

        // 3. Create collections
        echo "  📦 Creating collections...\n";
        $collections = $this->seedCollections();
        echo "     Created {$collections['count']} collections\n";

        // 4. Create collectables for each shop
        echo "  🧸 Creating collectables...\n";
        $collectables = $this->seedCollectables($shops['shops'], $collections['collections']);
        echo "     Created {$collectables['count']} collectables\n";

        // 5. Create variants for collectables
        echo "  🔧 Creating variants...\n";
        $variants = $this->seedVariants($collectables['collectables']);
        echo "     Created {$variants['count']} variants\n";

        // 6. Create tags for shops
        echo "  🏷️  Creating tags...\n";
        $tags = $this->seedTags($shops['shops']);
        echo "     Created {$tags['count']} tags\n";

        // 7. Create default lists for users (wishlist + cart)
        echo "  📝 Creating user lists...\n";
        $lists = $this->seedLists($users['all']);
        echo "     Created {$lists['count']} lists\n";

        // 8. Add items to lists
        echo "  🛒 Adding items to lists...\n";
        $listItems = $this->seedListItems($lists['lists'], $variants['variants']);
        echo "     Added {$listItems['count']} items\n";

        // 9. Create impressions
        echo "  ⭐ Creating impressions...\n";
        $impressions = $this->seedImpressions($users['buyers'], $collectables['collectables']);
        echo "     Created {$impressions['count']} impressions\n";

        echo "✅ Seeding completed!\n\n";
        echo "Summary:\n";
        echo "  Users: {$users['count']} ({$users['buyers_count']} buyers, {$users['sellers_count']} sellers)\n";
        echo "  Shops: {$shops['count']}\n";
        echo "  Collections: {$collections['count']}\n";
        echo "  Collectables: {$collectables['count']}\n";
        echo "  Variants: {$variants['count']}\n";
        echo "  Tags: {$tags['count']}\n";
        echo "  Lists: {$lists['count']}\n";
        echo "  List Items: {$listItems['count']}\n";
        echo "  Impressions: {$impressions['count']}\n";

        return [
            'users' => $users['all'],
            'shops' => $shops['shops'],
            'collections' => $collections['collections'],
            'collectables' => $collectables['collectables'],
            'variants' => $variants['variants'],
        ];
    }

    /**
     * Create test users with known credentials for E2E testing.
     */
    private function seedUsers(): array
    {
        $all = [];
        $buyers = [];
        $sellers = [];

        // Known test users for E2E
        $knownUsers = [
            // Buyers
            ['email' => 'buyer@test.com', 'password' => 'Test123!', 'name' => 'Maria Compradora', 'role' => 'buyer'],
            ['email' => 'buyer2@test.com', 'password' => 'Test123!', 'name' => 'Ana Colecionadora', 'role' => 'buyer'],
            ['email' => 'buyer3@test.com', 'password' => 'Test123!', 'name' => 'Carol Caçadora', 'role' => 'buyer'],
            // Sellers
            ['email' => 'seller@test.com', 'password' => 'Test123!', 'name' => 'João Vendedor', 'shop_name' => 'Loja do João', 'role' => 'seller'],
            ['email' => 'seller2@test.com', 'password' => 'Test123!', 'name' => 'Pedro Artesão', 'shop_name' => 'Artes do Pedro', 'role' => 'seller'],
            ['email' => 'seller3@test.com', 'password' => 'Test123!', 'name' => 'Lucas Curador', 'shop_name' => 'Curadoria do Lucas', 'role' => 'seller'],
            // Admin
            ['email' => 'admin@test.com', 'password' => 'Test123!', 'name' => 'Admin Doceiro', 'role' => 'admin'],
        ];

        foreach ($knownUsers as $userData) {
            $user = UserFactory::makeWithEmail($userData['email']);
            // Save user first to get database-generated UUID
            $user = $this->users->save($user);
            $all[] = $user;

            // Create identity using the saved user's ID
            $identity = UserIdentityFactory::makePasswordIdentity(
                $user->id,
                $userData['email'],
                $userData['password']
            );
            $this->identities->save($identity);

            if ($userData['role'] === 'buyer') {
                $buyers[] = $user;
            } elseif ($userData['role'] === 'seller') {
                $sellers[] = ['user' => $user, 'shop_name' => $userData['shop_name']];
            }
        }

        // Additional random users
        for ($i = 0; $i < 10; $i++) {
            $user = UserFactory::make();
            // Save user first to get database-generated UUID
            $user = $this->users->save($user);

            // Generate a valid email for the identity
            $email = Factory::faker()->unique()->safeEmail();

            $identity = UserIdentityFactory::makePasswordIdentity(
                $user->id,
                $email,
                'Test123!'
            );
            $this->identities->save($identity);

            $all[] = $user;
            $buyers[] = $user;
        }

        return [
            'all' => $all,
            'buyers' => $buyers,
            'sellers' => $sellers,
            'count' => count($all),
            'buyers_count' => count($buyers),
            'sellers_count' => count($sellers),
        ];
    }

    private function seedShops(array $sellers): array
    {
        $shops = [];

        foreach ($sellers as $sellerData) {
            $shop = ShopFactory::makeForOwner($sellerData['user']->id, [
                'name' => $sellerData['shop_name'],
            ]);
            // Save shop first to get database-generated UUID
            $shop = $this->shops->save($shop);
            $shops[] = $shop;
        }

        // Additional random shops
        $allUsers = $this->users->findAll();
        $buyerUsers = array_filter($allUsers, fn ($u) => !in_array($u, array_column($sellers, 'user')));

        foreach (array_slice($buyerUsers, 0, 5) as $user) {
            $shop = ShopFactory::makeForOwner($user->id);
            // Save shop first to get database-generated UUID
            $shop = $this->shops->save($shop);
            $shops[] = $shop;
        }

        return [
            'shops' => $shops,
            'count' => count($shops),
        ];
    }

    private function seedCollections(): array
    {
        $collections = [];

        for ($i = 0; $i < 8; $i++) {
            $collection = CollectionFactory::make();
            // Save collection first to get database-generated UUID
            $collection = $this->collections->save($collection);
            $collections[] = $collection;
        }

        return [
            'collections' => $collections,
            'count' => count($collections),
        ];
    }

    private function seedCollectables(array $shops, array $collections): array
    {
        $collectables = [];

        foreach ($shops as $shop) {
            // Each shop gets 3-8 collectables
            $count = rand(3, 8);
            $shopCollections = $collections;

            // Some shops have collectables in collections, some don't
            if (rand(0, 1)) {
                shuffle($shopCollections);
                $shopCollections = array_slice($shopCollections, 0, rand(1, 3));
            } else {
                $shopCollections = [];
            }

            for ($i = 0; $i < $count; $i++) {
                $collectionId = !empty($shopCollections)
                    ? $shopCollections[array_rand($shopCollections)]->id
                    : null;

                $collectable = CollectableFactory::make([
                    'shop_id' => $shop->id,
                    'collection_id' => $collectionId,
                ]);
                // Save collectable first to get database-generated UUID
                $collectable = $this->collectables->save($collectable);
                $collectables[] = $collectable;
            }
        }

        return [
            'collectables' => $collectables,
            'count' => count($collectables),
        ];
    }

    private function seedVariants(array $collectables): array
    {
        $variants = [];

        foreach ($collectables as $collectable) {
            // Each collectable gets 2-5 variants
            $count = rand(2, 5);
            $collectableVariants = CollectableVariantFactory::makeForCollectable($collectable->id, $count);

            foreach ($collectableVariants as $variant) {
                // Save variant first to get database-generated UUID
                $variant = $this->variants->save($variant);
                $variants[] = $variant;
            }
        }

        return [
            'variants' => $variants,
            'count' => count($variants),
        ];
    }

    private function seedTags(array $shops): array
    {
        $tags = [];

        foreach ($shops as $shop) {
            // Each shop gets 5-15 tags
            $count = rand(5, 15);
            $shopTags = TagFactory::makeForShop($shop->id, $count);

            foreach ($shopTags as $tag) {
                $this->tags->save($tag);
                $tags[] = $tag;
            }
        }

        return [
            'tags' => $tags,
            'count' => count($tags),
        ];
    }

    private function seedLists(array $users): array
    {
        $lists = [];

        foreach ($users as $user) {
            $userLists = CollectableListFactory::makeDefaultsForUser($user->id);
            foreach ($userLists as $list) {
                // Save list first to get database-generated UUID
                $list = $this->lists->save($list);
                $lists[] = $list;
            }
        }

        return [
            'lists' => $lists,
            'count' => count($lists),
        ];
    }

    private function seedListItems(array $lists, array $variants): array
    {
        $items = [];

        if (empty($variants)) {
            return ['items' => $items, 'count' => 0];
        }

        foreach ($lists as $list) {
            // Wishlists get 3-10 items, carts get 1-5
            $isWishlist = $list->type === 'wishlist';
            $isCart = $list->type === 'cart';
            $count = $isWishlist ? rand(3, 10) : ($isCart ? rand(1, 5) : rand(2, 8));

            $shuffledVariants = $variants;
            shuffle($shuffledVariants);
            $selectedVariants = array_slice($shuffledVariants, 0, min($count, count($shuffledVariants)));

            foreach ($selectedVariants as $variant) {
                $item = CollectableListItemFactory::make([
                    'list_id' => $list->id,
                    'collectable_id' => $variant->collectable_id,
                    'variant_id' => $variant->id,
                    'quantity' => rand(1, 3),
                ]);
                $this->listItems->save($item);
                $items[] = $item;
            }
        }

        return [
            'items' => $items,
            'count' => count($items),
        ];
    }

    private function seedImpressions(array $buyers, array $collectables): array
    {
        $impressions = [];

        if (empty($buyers) || empty($collectables)) {
            return ['impressions' => $impressions, 'count' => 0];
        }

        $buyerIds = array_map(fn ($u) => $u->id, $buyers);

        foreach ($collectables as $index => $collectable) {
            // Guarantee impressions for the first few collectables so product
            // pages and the landing page always have real social proof, then
            // give the remaining ones a 60% chance.
            if ($index >= 6 && rand(0, 99) >= 60) {
                continue;
            }

            // Pick 1-5 random buyers
            shuffle($buyerIds);
            $selectedBuyers = array_slice(
                $buyerIds,
                0,
                rand(1, min(5, count($buyerIds)))
            );

            $collectableImpressions = ImpressionFactory::makeForCollectable($collectable->id, $selectedBuyers);

            foreach ($collectableImpressions as $impression) {
                $this->impressions->save($impression);
                $impressions[] = $impression;
            }
        }

        return [
            'impressions' => $impressions,
            'count' => count($impressions),
        ];
    }
}