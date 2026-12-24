<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('screenings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->foreignId('filled_by')->nullable()->constrained('users')->nullOnDelete();
            $t->string('source')->default('petugas'); // petugas|member
            $t->json('answers'); // 40 jawaban skor 0-3, 10 per pilar
            $t->json('scores'); // skor 0-100 per pilar
            $t->unsignedSmallInteger('overall_score')->default(0);
            $t->string('category'); // siap|perlu_pembinaan|perlu_pendampingan_intensif
            $t->text('recommendation')->nullable();
            $t->json('flags')->nullable();
            $t->string('follow_up_status')->default('belum'); // belum|dalam_proses|selesai
            $t->text('follow_up_notes')->nullable();
            $t->date('assessed_at')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('screenings');
    }
};
