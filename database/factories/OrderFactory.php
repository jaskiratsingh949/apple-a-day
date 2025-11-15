<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = $this->faker->randomFloat(2, 80, 250);
        $tax = round($subtotal * 0.05, 2);
        $delivery = $this->faker->randomElement([0, 15]);

        return [
            'user_id' => \App\Models\User::factory(),
            'cart_id' => null,
            'status' => $this->faker->randomElement(['pending', 'confirmed', 'completed']),
            'order_type' => $this->faker->randomElement(['normal', 'bulk', 'vip']),
            'service_mode' => $this->faker->randomElement(['dine-in', 'takeaway']),
            'payment_status' => $this->faker->randomElement(['pending', 'paid']),
            'payment_method' => $this->faker->randomElement(['cash', 'card', 'upi']),
            'subtotal' => $subtotal,
            'discount_total' => 0,
            'tax_total' => $tax,
            'delivery_fee' => $delivery,
            'grand_total' => $subtotal + $tax + $delivery,
            'items_count' => $this->faker->numberBetween(1, 5),
            'contact_name' => $this->faker->name(),
            'contact_phone' => $this->faker->phoneNumber(),
            'contact_email' => $this->faker->safeEmail(),
            'table_number' => $this->faker->optional()->randomDigitNotNull(),
            'scheduled_for' => $this->faker->optional()->dateTimeBetween('now', '+2 days'),
            'special_requests' => $this->faker->optional()->sentence(),
            'extra_details' => ['notes' => $this->faker->sentence()],
        ];
    }
}
