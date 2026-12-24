<?php

use App\Modules\Auth\Http\Controllers\AuthController;
use App\Modules\Auth\Http\Controllers\ProfileController;
use App\Modules\Pengaturan\Http\Controllers\AdminUserController;
use App\Modules\Pengaturan\Http\Controllers\SettingsController;
use App\Modules\Keuangan\Http\Controllers\InvoiceController;
use App\Modules\Kelas\Http\Controllers\AttendanceController;
use App\Modules\Kelas\Http\Controllers\ClassController;
use App\Modules\Kelas\Http\Controllers\RombonganController;
use App\Modules\Kelas\Http\Controllers\SessionController;
use App\Modules\Layanan\Http\Controllers\QueueController;
use App\Modules\Layanan\Http\Controllers\ReferralController;
use App\Modules\Member\Http\Controllers\MemberController;
use App\Modules\Mitra\Http\Controllers\PartnerController;
use App\Modules\Pimpinan\Http\Controllers\SummaryController;
use App\Modules\Portal\Http\Controllers\PortalController;
use App\Modules\Rapor\Http\Controllers\ReportCardController;
use App\Modules\Screening\Http\Controllers\ScreeningController;
use App\Modules\Sholat\Http\Controllers\PrayerTimeController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/otp/request', [AuthController::class, 'requestOtp']);
    Route::post('/auth/otp/verify', [AuthController::class, 'verifyOtp']);
    Route::post('/auth/google', [AuthController::class, 'google']);
    Route::get('/prayer-times', PrayerTimeController::class);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/zakat/settings', [SettingsController::class, 'zakatSettings']);
        Route::get('/curriculum', fn () => response()->json(['data' => config('istithoah.curriculum')]));
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::put('/profile/password', [ProfileController::class, 'password']);

        // Hak Akses, Pengaturan, Jejak Audit, transaksi: khusus Super Admin.
        Route::middleware('role:super_admin')->group(function () {
            Route::apiResource('admin/users', AdminUserController::class)->except(['create', 'edit', 'show']);
            Route::get('/admin/settings', [SettingsController::class, 'index']);
            Route::put('/admin/settings', [SettingsController::class, 'update']);
            Route::get('/admin/audit-logs', [SettingsController::class, 'auditLogs']);
            Route::get('/transactions', [SettingsController::class, 'transactions']);
            Route::post('/transactions', [SettingsController::class, 'storeTransaction']);
        });

        // Member: Tenaga Kesehatan lihat saja; tulis Super Admin/Wali Kelas; hapus Super Admin.
        Route::middleware('role:super_admin,wali_kelas,tenaga_kesehatan')->group(function () {
            Route::get('/members', [MemberController::class, 'index']);
            Route::get('/members/{id}', [MemberController::class, 'show']);
        });
        Route::middleware('role:super_admin,wali_kelas')->group(function () {
            Route::post('/members', [MemberController::class, 'store']);
            Route::post('/members/{id}/photo', [MemberController::class, 'uploadPhoto']);
            Route::put('/members/{id}', [MemberController::class, 'update']);
            Route::apiResource('rombongan', RombonganController::class)->except(['create', 'edit']);
            Route::get('/wali-kelas-options', [ClassController::class, 'waliOptions']);
            Route::apiResource('classes', ClassController::class)->except(['create', 'edit']);
            Route::apiResource('sessions', SessionController::class)->except(['create', 'edit']);
            Route::post('/attendance/qr', [AttendanceController::class, 'qr']);
            Route::get('/attendance', [AttendanceController::class, 'index']);
        });
        Route::delete('/members/{id}', [MemberController::class, 'destroy'])
            ->middleware('role:super_admin');

        // Kuesioner Screening Awal 4 Pilar.
        Route::middleware('role:super_admin,wali_kelas,tenaga_kesehatan')->group(function () {
            Route::get('/screenings', [ScreeningController::class, 'index']);
            Route::post('/screenings', [ScreeningController::class, 'store']);
            Route::put('/screenings/{id}', [ScreeningController::class, 'update']);
        });
        Route::delete('/screenings/{id}', [ScreeningController::class, 'destroy'])
            ->middleware('role:super_admin');
        Route::get('/members/{id}/invoices', [MemberController::class, 'invoices'])
            ->middleware('role:super_admin,wali_kelas');

        // Rapor: Wali Kelas & Super Admin semua pilar; Tenaga Kesehatan WAL 'AAFIYAH saja.
        Route::middleware('role:super_admin,wali_kelas,tenaga_kesehatan')->group(function () {
            Route::apiResource('report-cards', ReportCardController::class)
                ->except(['create', 'edit']);
        });

        // Layanan & mitra.
        Route::middleware('role:super_admin,tenaga_kesehatan,mitra_fasyankes')->group(function () {
            Route::apiResource('queue', QueueController::class)->except(['create', 'edit']);
            Route::apiResource('referrals', ReferralController::class)->except(['create', 'edit']);
        });
        Route::middleware('role:super_admin,tenaga_kesehatan')->group(function () {
            Route::get('/partners', [PartnerController::class, 'index']);
            Route::get('/partners/{id}', [PartnerController::class, 'show']);
        });
        Route::middleware('role:super_admin')->group(function () {
            Route::post('/partners', [PartnerController::class, 'store']);
            Route::put('/partners/{id}', [PartnerController::class, 'update']);
            Route::delete('/partners/{id}', [PartnerController::class, 'destroy']);
            Route::apiResource('invoices', InvoiceController::class)->except(['create', 'edit']);
        });
        Route::middleware('role:super_admin,member')->group(function () {
            Route::post('/invoices/{id}/pay-qris', [InvoiceController::class, 'payQris']);
            Route::get('/invoices/{id}/status', [InvoiceController::class, 'status']);
        });

        Route::middleware('role:mitra_fasyankes')->group(function () {
            Route::get('/mitra/profil', [PartnerController::class, 'profilSaya']);
            Route::put('/mitra/profil', [PartnerController::class, 'updateProfilSaya']);
        });

        // Ringkasan agregat.
        Route::get('/dashboard/summary', SummaryController::class)
            ->middleware('role:super_admin,pimpinan,mitra_lintas_sektor');

        // Portal Member (data sendiri).
        Route::middleware('role:member')->prefix('portal')->group(function () {
            Route::get('/beranda', [PortalController::class, 'beranda']);
            Route::get('/jadwal', [PortalController::class, 'jadwal']);
            Route::get('/rapor', [PortalController::class, 'rapor']);
            Route::get('/kartu', [PortalController::class, 'kartu']);
            Route::get('/tagihan', [PortalController::class, 'tagihan']);
            Route::get('/kesiapan', [ScreeningController::class, 'portalIndex']);
            Route::post('/kesiapan', [ScreeningController::class, 'portalStore']);
        });
    });
});
