<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductVariant>
 */
class ProductVariantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = $this->faker->randomElement(['Regular', 'Jumbo', 'With Butter', 'Extra Cheese']);

        return [
            'product_id' => \App\Models\Product::factory(),
            'name' => $name,
            'sku' => strtoupper($this->faker->bothify('VAR-###')),
            'price' => $this->faker->randomFloat(2, 5, 120),
            'stock' => $this->faker->numberBetween(10, 50),
            'options' => [
                'size' => $this->faker->randomElement(['Small', 'Medium', 'Large']),
                'spice_level' => $this->faker->randomElement(['Mild', 'Medium', 'Hot']),
            ],
            'is_default' => $this->faker->boolean(30),
            'is_active' => true,
        ];
    }
}
