<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = $this->faker->randomElement([
            'Aloo Paratha',
            'Paneer Paratha',
            'Masala Dosa',
            'Idli with Sambhar',
            'Poha Delight',
            'Veg Sandwich',
            'Fruit Bowl',
            'Cold Coffee',
        ]);

        $basePrice = $this->faker->randomFloat(2, 20, 200);

        return [
            'category_id' => \App\Models\Category::factory(),
            'name' => $name,
            'slug' => str($name)->slug('-') . '-' . $this->faker->unique()->numberBetween(100, 999),
            'sku' => strtoupper($this->faker->bothify('APL-###')),
            'short_description' => $this->faker->sentence(10),
            'description' => $this->faker->paragraph(3),
            'base_price' => $basePrice,
            'prep_time_minutes' => $this->faker->numberBetween(5, 25),
            'calories' => $this->faker->numberBetween(180, 650),
            'stock' => $this->faker->numberBetween(10, 100),
            'max_order_quantity' => 5,
            'meal_period' => $this->faker->randomElement(['breakfast', 'lunch', 'snack']),
            'available_from' => $this->faker->randomElement(['07:00', '09:00', '11:00']),
            'available_until' => $this->faker->randomElement(['14:00', '18:00', '21:00']),
            'tags' => $this->faker->randomElements(['spicy', 'new', 'chef-special', 'best-seller'], 2),
            'metadata' => [
                'allergens' => $this->faker->randomElements(['nuts', 'dairy', 'gluten'], 1),
            ],
            'is_featured' => $this->faker->boolean(40),
            'is_active' => true,
        ];
    }
}
