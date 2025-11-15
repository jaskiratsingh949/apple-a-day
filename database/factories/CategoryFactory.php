<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Category>
 */
class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = $this->faker->unique()->randomElement([
            'Breakfast',
            'Lunch',
            'Dinner',
            'Snacks',
            'Beverages',
        ]);

        return [
            'name' => $name,
            'slug' => str($name)->slug('-'),
            'description' => $this->faker->sentence(12),
            'display_order' => $this->faker->numberBetween(1, 5),
            'available_from' => '07:00',
            'available_until' => '20:00',
            'available_days' => ['mon', 'tue', 'wed', 'thu', 'fri'],
            'is_active' => true,
        ];
    }
}
