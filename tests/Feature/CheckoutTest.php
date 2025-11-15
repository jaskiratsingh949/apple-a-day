<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Category;
use App\Models\Cart;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        
        // Seed roles
        $this->artisan('db:seed', ['--class' => 'RolePermissionSeeder']);
    }

    public function test_user_can_place_order()
    {
        $user = User::factory()->create();
        $user->assignRole('customer');
        
        $category = Category::factory()->create();
        $product = Product::factory()->create(['category_id' => $category->id]);
        $variant = ProductVariant::factory()->create([
            'product_id' => $product->id,
            'price' => 10.00,
        ]);
        
        $cart = Cart::factory()->create([
            'user_id' => $user->id,
            'status' => 'active',
            'subtotal' => 20.00,
            'grand_total' => 20.00,
            'items_count' => 2,
        ]);

        $cart->items()->create([
            'product_id' => $product->id,
            'product_variant_id' => $variant->id,
            'quantity' => 2,
            'unit_price' => 10.00,
            'total_price' => 20.00,
        ]);

        $orderData = [
            'cart_id' => $cart->id,
            'contact_name' => 'John Doe',
            'contact_phone' => '1234567890',
            'contact_email' => 'john@example.com',
            'service_mode' => 'delivery',
            'payment_method' => 'card',
            'address' => [
                'line1' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'pincode' => '10001',
            ],
        ];

        $response = $this->actingAs($user)
            ->postJson('/api/orders', $orderData);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'message',
                'order' => [
                    'id',
                    'order_number',
                    'order_code',
                    'grand_total',
                    'status',
                ],
            ]);

        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'contact_name' => 'John Doe',
            'status' => 'received',
        ]);

        $this->assertDatabaseHas('order_items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);
    }

    public function test_checkout_requires_address()
    {
        $user = User::factory()->create();
        $user->assignRole('customer');
        
        $cart = Cart::factory()->create([
            'user_id' => $user->id,
            'status' => 'active',
        ]);

        $response = $this->actingAs($user)
            ->postJson('/api/orders', [
                'cart_id' => $cart->id,
                'contact_name' => 'John Doe',
                'contact_phone' => '1234567890',
                'service_mode' => 'delivery',
                'payment_method' => 'card',
                // Missing address
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['address']);
    }

    public function test_cannot_checkout_empty_cart()
    {
        $user = User::factory()->create();
        $user->assignRole('customer');
        
        $cart = Cart::factory()->create([
            'user_id' => $user->id,
            'status' => 'active',
        ]);
        // Cart has no items

        $response = $this->actingAs($user)
            ->postJson('/api/orders', [
                'cart_id' => $cart->id,
                'contact_name' => 'John Doe',
                'contact_phone' => '1234567890',
                'service_mode' => 'delivery',
                'payment_method' => 'card',
                'address' => [
                    'line1' => '123 Main St',
                    'city' => 'New York',
                    'state' => 'NY',
                    'pincode' => '10001',
                ],
            ]);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Cart is empty',
            ]);
    }
}

