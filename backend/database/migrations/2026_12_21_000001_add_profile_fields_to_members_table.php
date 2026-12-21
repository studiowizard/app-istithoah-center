<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            if (!Schema::hasColumn('members', 'old_group')) {
                $table->string('old_group')->nullable();
            }
            if (!Schema::hasColumn('members', 'blood_type')) {
                $table->string('blood_type', 10)->nullable();
            }
            if (!Schema::hasColumn('members', 'emergency_contact')) {
                $table->string('emergency_contact')->nullable();
            }
            if (!Schema::hasColumn('members', 'notes')) {
                $table->text('notes')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $columns = array_values(array_filter(
                ['old_group', 'blood_type', 'emergency_contact', 'notes'],
                fn (string $column) => Schema::hasColumn('members', $column),
            ));
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
