<?php

declare(strict_types=1);

namespace Database\Factories;

use Faker\Factory as FakerFactory;
use Faker\Generator;

abstract class Factory
{
    protected static ?Generator $faker = null;

    public static function faker(): Generator
    {
        if (self::$faker === null) {
            self::$faker = FakerFactory::create('pt_BR');
        }
        return self::$faker;
    }

    /**
     * Create a single instance using the factory's definition.
     */
    abstract public static function make(): object;

    /**
     * Create multiple instances.
     *
     * @return list<object>
     */
    public static function makeMany(int $count): array
    {
        return array_map(fn () => self::make(), range(1, $count));
    }
}