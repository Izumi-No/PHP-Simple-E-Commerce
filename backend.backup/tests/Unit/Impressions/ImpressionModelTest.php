<?php
declare(strict_types=1);
namespace Tests\Unit\Impressions;

use Izumi\Backend\app\Models\Impression\Impression;
use PHPUnit\Framework\TestCase;

class ImpressionModelTest extends TestCase
{
    private ?Impression $impression;

    public function setUp(): void
    {
        $impression = Impression::create([
            'user_id' => '550e8400-e29b-41d4-a716-446655440000',
            'collectable_id' => '550e8400-e29b-41d4-a716-446655440001',
            'rating' => 5,
            'content' => 'Amazing card, perfect condition!',
            'images' => ['https://example.com/review.jpg'],
        ]);
        if ($impression instanceof Impression) {
            $this->impression = $impression;
        } else {
            $this->fail('Failed to create impression in setUp');
        }
    }

    public function testImpressionCreation(): void
    {
        $this->assertInstanceOf(Impression::class, $this->impression);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440000', $this->impression->user_id);
        $this->assertEquals('550e8400-e29b-41d4-a716-446655440001', $this->impression->collectable_id);
        $this->assertEquals(5, $this->impression->rating);
        $this->assertEquals('Amazing card, perfect condition!', $this->impression->content);
        $this->assertEquals(['https://example.com/review.jpg'], $this->impression->images);
    }

    public function testImpressionCreationWithInvalidData(): void
    {
        $impression = Impression::create([
            'user_id' => '',
            'collectable_id' => '',
            'rating' => 0,
            'rating' => 6,
            'content' => '',
            'images' => ['invalid-url'],
        ]);

        $this->assertIsArray($impression);
        $this->assertContainsOnlyInstancesOf(\Izumi\Backend\app\Shared\Errors\Error::class, $impression);
    }

    public function testImpressionReconstruction(): void
    {
        $reconstructed = Impression::fromArray([
            'id' => $this->impression->id,
            'user_id' => $this->impression->user_id,
            'collectable_id' => $this->impression->collectable_id,
            'rating' => $this->impression->rating,
            'content' => $this->impression->content,
            'images' => $this->impression->images,
        ]);

        $this->assertInstanceOf(Impression::class, $reconstructed);
        $this->assertEquals($this->impression->id, $reconstructed->id);
        $this->assertEquals($this->impression->user_id, $reconstructed->user_id);
        $this->assertEquals($this->impression->collectable_id, $reconstructed->collectable_id);
        $this->assertEquals($this->impression->rating, $reconstructed->rating);
        $this->assertEquals($this->impression->content, $reconstructed->content);
        $this->assertEquals($this->impression->images, $reconstructed->images);
    }

    public function testImpressionUpdate(): void
    {
        $errors = $this->impression->update([
            'rating' => 4,
            'content' => 'Updated review',
            'images' => ['https://example.com/new.jpg'],
        ]);

        $this->assertEmpty($errors);
        $this->assertEquals(4, $this->impression->rating);
        $this->assertEquals('Updated review', $this->impression->content);
        $this->assertEquals(['https://example.com/new.jpg'], $this->impression->images);
    }

    public function testImpressionToArray(): void
    {
        $array = $this->impression->toArray();

        $this->assertArrayHasKey('id', $array);
        $this->assertArrayHasKey('user_id', $array);
        $this->assertArrayHasKey('collectable_id', $array);
        $this->assertArrayHasKey('rating', $array);
        $this->assertArrayHasKey('content', $array);
        $this->assertArrayHasKey('images', $array);
    }
}