<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        foreach (['members', 'classes', 'rombongan'] as $table) {
            if (Schema::hasColumn($table, 'service_package')) {
                Schema::table($table, fn (Blueprint $t) => $t->dropColumn('service_package'));
            }
        }
    }
    public function down(): void {
        foreach (['members', 'classes', 'rombongan'] as $table) {
            if (!Schema::hasColumn($table, 'service_package')) {
                Schema::table($table, fn (Blueprint $t) => $t->string('service_package', 20)->nullable());
            }
        }
    }
};
