<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            if (!Schema::hasColumn('members', 'birth_date')) {
                // Nullable: member lama belum tentu diketahui tanggal lahirnya, tidak dikarang.
                $table->date('birth_date')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            if (Schema::hasColumn('members', 'birth_date')) {
                $table->dropColumn('birth_date');
            }
        });
    }
};
