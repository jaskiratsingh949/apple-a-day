<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Payment>
 */
class PaymentFactory extends Factory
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
            'user_id' => \App\Models\User::factory(),
            'amount' => $amount = $this->faker->randomFloat(2, 80, 250),
            'currency' => 'INR',
            'provider' => $this->faker->randomElement(['mock', 'ccavenue']),
            'status' => $this->faker->randomElement(['initiated', 'paid', 'failed']),
            'transaction_id' => strtoupper($this->faker->bothify('TXN####')),
            'payment_reference' => strtoupper($this->faker->bothify('REF####')),
            'payload' => ['message' => 'Mock payment response'],
            'paid_at' => $this->faker->optional()->dateTimeBetween('-2 days'),
        ];
    }
}
