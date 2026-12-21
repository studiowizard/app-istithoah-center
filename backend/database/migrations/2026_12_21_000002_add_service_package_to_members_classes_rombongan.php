<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Paket layanan IC: basic (ISTITHOAH BASIC), plus (ISTITHOAH PLUS),
    // premium (ISTITHOAH PREMIUM / INTEGRATED). Harga belum ditetapkan.
    // Nullable: data lama kosong sampai dipilih petugas.
    public function up(): void
    {
        foreach (['members', 'classes', 'rombongan'] as $table) {
            if (!Schema::hasColumn($table, 'service_package')) {
                Schema::table($table, function (Blueprint $t) {
                    $t->string('service_package', 20)->nullable();
                });
            }
        }
    }

    public function down(): void
    {
        foreach (['members', 'classes', 'rombongan'] as $table) {
            if (Schema::hasColumn($table, 'service_package')) {
                Schema::table($table, function (Blueprint $t) {
                    $t->dropColumn('service_package');
                });
            }
        }
    }
};
