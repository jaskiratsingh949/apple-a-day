<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('order_code', 20)->unique(); // example: ORD20251107-00123
            $table->decimal('order_amount', 10, 2);
            $table->enum('payment_status', ['pending', 'success', 'failed', 'refunded'])->default('pending');
            $table->enum('order_status', ['received', 'preparing', 'ready', 'handed_over', 'cancelled'])->default('received');
            $table->enum('payment_mode', ['online', 'wallet', 'cash'])->default('online');
            $table->string('transaction_id', 100)->nullable();
            $table->enum('order_type', ['bulk', 'normal', 'vip'])->default('normal');
            $table->enum('serving_type', ['dine_in', 'takeaway']);
            $table->json('addition_info')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
