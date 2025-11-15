<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('contact_name')->nullable()->after('user_id');
            $table->string('contact_phone', 20)->nullable()->after('contact_name');
            $table->string('contact_email')->nullable()->after('contact_phone');
            $table->json('address')->nullable()->after('contact_email');
            $table->text('special_requests')->nullable()->after('addition_info');
            $table->decimal('subtotal', 10, 2)->default(0)->after('order_amount');
            $table->decimal('grand_total', 10, 2)->default(0)->after('subtotal');
        });
        
        // Modify serving_type enum to include 'delivery'
        DB::statement("ALTER TABLE orders MODIFY COLUMN serving_type ENUM('dine_in', 'takeaway', 'delivery') DEFAULT 'delivery'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'contact_name',
                'contact_phone',
                'contact_email',
                'address',
                'special_requests',
                'subtotal',
                'grand_total'
            ]);
        });
        
        // Revert serving_type enum
        DB::statement("ALTER TABLE orders MODIFY COLUMN serving_type ENUM('dine_in', 'takeaway') DEFAULT 'dine_in'");
    }
};
