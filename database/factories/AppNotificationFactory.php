<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\AppNotification>
 */
class AppNotificationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => \App\Models\User::factory(),
            'title' => $this->faker->randomElement(['Order Confirmed', 'Order Ready', 'Special Offer']),
            'message' => $this->faker->sentence(10),
            'type' => $this->faker->randomElement(['order', 'offer', 'reminder']),
            'action_text' => $this->faker->optional()->randomElement(['View', 'Reorder']),
            'action_url' => $this->faker->optional()->url(),
            'data' => ['icon' => 'check'],
            'sent_at' => now(),
        ];
    }
}
