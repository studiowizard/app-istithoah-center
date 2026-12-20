<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Tabel inti Istithoah Center. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $t) {
            $t->id(); $t->string('slug')->unique(); $t->string('label'); $t->timestamps();
        });

        Schema::create('rombongan', function (Blueprint $t) {
            $t->id(); $t->string('name'); $t->string('code')->nullable();
            $t->string('wali_kelas')->nullable(); $t->string('kecamatan')->nullable();
            $t->string('kbihu')->nullable(); $t->unsignedSmallInteger('estimated_departure_year')->nullable();
            $t->unsignedInteger('capacity')->nullable(); $t->string('schedule')->nullable();
            $t->string('location')->nullable(); $t->string('status')->default('aktif'); $t->timestamps();
        });

        Schema::create('members', function (Blueprint $t) {
            $t->id(); $t->string('member_number')->unique(); $t->string('name');
            $t->string('portion_number')->nullable(); $t->string('whatsapp')->nullable();
            $t->string('email')->nullable(); $t->string('kecamatan')->nullable();
            $t->string('kbihu')->nullable();
            $t->string('risk_level')->default('belum_dinilai'); // rendah|sedang|tinggi|belum_dinilai
            $t->unsignedSmallInteger('estimated_departure_year')->nullable();
            $t->foreignId('rombongan_id')->nullable()->constrained('rombongan')->nullOnDelete();
            $t->string('photo_path')->nullable();
            $t->string('card_status')->default('belum'); // belum|sudah|perlu_cetak_ulang
            $t->date('card_valid_until')->nullable();
            $t->string('status')->default('aktif'); $t->timestamps();
        });

        Schema::table('users', function (Blueprint $t) {
            $t->string('role')->default('member')->index();
            $t->string('whatsapp')->nullable();
            $t->foreignId('member_id')->nullable()->constrained('members')->nullOnDelete();
            $t->unsignedBigInteger('partner_id')->nullable();
            $t->string('institution')->nullable(); // Mitra Lintas Sektor
            $t->boolean('is_active')->default(true);
        });

        Schema::create('classes', function (Blueprint $t) {
            $t->id(); $t->string('name');
            $t->string('type')->default('paket'); // paket|intensif
            $t->string('pillar')->nullable(); $t->string('focus')->nullable();
            $t->string('mentor')->nullable();
            $t->foreignId('rombongan_id')->nullable()->constrained('rombongan')->nullOnDelete();
            $t->unsignedInteger('capacity')->nullable(); $t->string('schedule')->nullable();
            $t->string('location')->nullable(); $t->string('status')->default('aktif'); $t->timestamps();
        });

        Schema::create('class_members', function (Blueprint $t) {
            $t->id();
            $t->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->unique(['class_id', 'member_id']); $t->timestamps();
        });

        Schema::create('class_sessions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $t->unsignedInteger('sequence')->nullable(); $t->string('pillar')->nullable();
            $t->string('title'); $t->string('instructor')->nullable();
            $t->dateTime('starts_at')->nullable(); $t->string('location')->nullable();
            $t->string('status')->default('terjadwal'); $t->timestamps();
        });

        Schema::create('attendance', function (Blueprint $t) {
            $t->id();
            $t->foreignId('session_id')->constrained('class_sessions')->cascadeOnDelete();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->string('status')->default('hadir'); // hadir|izin|sakit|tidak_hadir
            $t->dateTime('checked_in_at')->nullable();
            $t->string('method')->default('manual'); // qr|manual
            $t->unique(['session_id', 'member_id']); $t->timestamps();
        });

        Schema::create('report_cards', function (Blueprint $t) {
            $t->id();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->string('period'); $t->date('assessed_at')->nullable();
            $t->unsignedTinyInteger('score_wal_aafiyah')->nullable();
            $t->unsignedTinyInteger('score_bilbarokah')->nullable();
            $t->unsignedTinyInteger('score_fii_amanillah')->nullable();
            $t->unsignedTinyInteger('score_al_mabrur')->nullable();
            $t->string('recommendation')->nullable();
            $t->string('assessor')->nullable(); $t->text('notes')->nullable();
            $t->unique(['member_id', 'period']); $t->timestamps();
        });

        Schema::create('partners', function (Blueprint $t) {
            $t->id(); $t->string('name');
            $t->string('tier'); // rs|klinik|praktek_dokter
            $t->string('address')->nullable(); $t->string('kecamatan')->nullable();
            $t->string('pic')->nullable(); $t->string('phone')->nullable();
            $t->text('services')->nullable(); $t->string('service_hours')->nullable();
            $t->string('cooperation_status')->default('calon'); // calon|pembahasan|aktif|nonaktif
            $t->text('notes')->nullable(); $t->timestamps();
        });

        Schema::table('users', function (Blueprint $t) {
            $t->foreign('partner_id')->references('id')->on('partners')->nullOnDelete();
        });

        Schema::create('service_queue', function (Blueprint $t) {
            $t->id();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->foreignId('partner_id')->nullable()->constrained('partners')->nullOnDelete();
            $t->string('service_type'); $t->unsignedInteger('queue_number')->nullable();
            $t->date('scheduled_date'); $t->string('session_time')->nullable();
            $t->string('location')->nullable();
            $t->string('status')->default('terdaftar');
            $t->boolean('registration_fee_recorded')->default(false); $t->timestamps();
        });

        Schema::create('referrals', function (Blueprint $t) {
            $t->id();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->foreignId('partner_id')->constrained('partners')->cascadeOnDelete();
            $t->foreignId('parent_referral_id')->nullable()->constrained('referrals')->nullOnDelete();
            $t->string('origin')->nullable(); $t->string('reason_category')->nullable();
            $t->date('referred_at')->nullable(); $t->dateTime('scheduled_at')->nullable();
            $t->string('status')->default('dibuat'); $t->text('result')->nullable();
            $t->string('pic')->nullable(); $t->timestamps();
        });

        Schema::create('invoices', function (Blueprint $t) {
            $t->id();
            $t->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $t->string('invoice_number')->unique();
            $t->json('components')->nullable();
            $t->unsignedBigInteger('total')->default(0);
            $t->date('due_date')->nullable();
            $t->string('status')->default('belum_dibayar');
            $t->string('provider')->nullable(); $t->string('provider_reference')->nullable();
            $t->text('payment_link_url')->nullable(); $t->dateTime('paid_at')->nullable();
            $t->text('notes')->nullable(); $t->timestamps();
        });

        Schema::create('transactions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('member_id')->nullable()->constrained('members')->nullOnDelete();
            $t->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $t->string('type'); $t->bigInteger('amount');
            $t->string('direction')->default('masuk');
            $t->string('description')->nullable(); $t->date('occurred_at')->nullable();
            $t->timestamps();
        });

        Schema::create('settings', function (Blueprint $t) {
            $t->id(); $t->string('key')->unique(); $t->json('value')->nullable(); $t->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id(); $t->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $t->string('role')->nullable(); $t->string('action');
            $t->string('subject_type')->nullable(); $t->unsignedBigInteger('subject_id')->nullable();
            $t->string('ip_address')->nullable(); $t->dateTime('created_at')->nullable();
        });

        Schema::create('otp_codes', function (Blueprint $t) {
            $t->id(); $t->string('whatsapp')->index(); $t->string('code_hash');
            $t->dateTime('expires_at'); $t->dateTime('consumed_at')->nullable(); $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['otp_codes','audit_logs','settings','transactions','invoices','referrals',
                  'service_queue','partners','report_cards','attendance','class_sessions',
                  'class_members','classes'] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::table('users', function (Blueprint $t) {
            $t->dropConstrainedForeignId('member_id');
            $t->dropColumn(['role','whatsapp','partner_id','institution','is_active']);
        });
        Schema::dropIfExists('members');
        Schema::dropIfExists('rombongan');
        Schema::dropIfExists('roles');
    }
};
