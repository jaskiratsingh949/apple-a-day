<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\OrderItem>
 */
class OrderItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => \App\Models\Order::factory(),
            'product_id' => \App\Models\Product::factory(),
            'product_variant_id' => null,
            'product_name' => $this->faker->randomElement(['Aloo Paratha', 'Paneer Paratha', 'Idli with Sambhar']),
            'variant_name' => $this->faker->optional()->randomElement(['Regular', 'With Butter']),
            'quantity' => $quantity = $this->faker->numberBetween(1, 3),
            'unit_price' => $unitPrice = $this->faker->randomFloat(2, 30, 120),
            'total_price' => $unitPrice * $quantity,
            'addons' => [],
            'notes' => $this->faker->optional()->sentence(),
        ];
    }
}
