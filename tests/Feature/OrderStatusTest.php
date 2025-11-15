<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Order;
use App\Models\AppNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderStatusTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        
        // Seed roles
        $this->artisan('db:seed', ['--class' => 'RolePermissionSeeder']);
    }

    public function test_admin_can_update_order_status()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        
        $customer = User::factory()->create();
        $customer->assignRole('customer');
        
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'status' => 'received',
        ]);

        $response = $this->actingAs($admin)
            ->patchJson("/api/admin/orders/{$order->id}/status", [
                'status' => 'preparing',
            ]);

        $response->assertStatus(200);
        
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'preparing',
        ]);

        // Check if notification was created
        $this->assertDatabaseHas('app_notifications', [
            'user_id' => $customer->id,
            'type' => 'order',
        ]);
    }

    public function test_order_status_updates_prepared_at_timestamp()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        
        $customer = User::factory()->create();
        $customer->assignRole('customer');
        
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'status' => 'received',
            'prepared_at' => null,
        ]);

        $this->actingAs($admin)
            ->patchJson("/api/admin/orders/{$order->id}/status", [
                'status' => 'preparing',
            ]);

        $order->refresh();
        $this->assertNotNull($order->prepared_at);
    }

    public function test_order_status_updates_served_at_timestamp()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        
        $customer = User::factory()->create();
        $customer->assignRole('customer');
        
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'status' => 'out_for_delivery',
            'served_at' => null,
        ]);

        $this->actingAs($admin)
            ->patchJson("/api/admin/orders/{$order->id}/status", [
                'status' => 'delivered',
            ]);

        $order->refresh();
        $this->assertNotNull($order->served_at);
    }

    public function test_customer_cannot_update_order_status()
    {
        $customer = User::factory()->create();
        $customer->assignRole('customer');
        
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'status' => 'received',
        ]);

        $response = $this->actingAs($customer)
            ->patchJson("/api/admin/orders/{$order->id}/status", [
                'status' => 'delivered',
            ]);

        $response->assertStatus(403);
    }

    public function test_customer_can_view_own_orders()
    {
        $customer = User::factory()->create();
        $customer->assignRole('customer');
        
        Order::factory()->count(3)->create([
            'user_id' => $customer->id,
        ]);

        $response = $this->actingAs($customer)->getJson('/api/orders');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'order_number',
                        'status',
                        'grand_total',
                    ],
                ],
            ]);
    }

    public function test_customer_cannot_view_others_orders()
    {
        $customer1 = User::factory()->create();
        $customer1->assignRole('customer');
        
        $customer2 = User::factory()->create();
        $customer2->assignRole('customer');
        
        $order = Order::factory()->create([
            'user_id' => $customer2->id,
        ]);

        $response = $this->actingAs($customer1)
            ->getJson("/api/orders/{$order->id}");

        $response->assertStatus(404);
    }
}

