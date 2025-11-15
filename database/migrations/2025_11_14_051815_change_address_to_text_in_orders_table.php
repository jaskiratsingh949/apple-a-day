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
        // Change address field from JSON to TEXT
        DB::statement("ALTER TABLE orders MODIFY COLUMN address TEXT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert address field back to JSON
        DB::statement("ALTER TABLE orders MODIFY COLUMN address JSON NULL");
    }
};
