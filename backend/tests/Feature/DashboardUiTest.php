<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardUiTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_utama_memuat_dashboard(): void
    {
        $this->get('/')->assertOk()->assertSee('Istithoah Center')
            ->assertSee('/js/dashboard.js', false);
    }

    public function test_hak_akses_dan_pengaturan_khusus_super_admin(): void
    {
        $wali = User::factory()->create(['role' => Role::WaliKelas, 'is_active' => true]);
        $this->actingAs($wali, 'sanctum')->getJson('/api/v1/admin/users')->assertForbidden();
        $this->actingAs($wali, 'sanctum')->getJson('/api/v1/admin/settings')->assertForbidden();

        $admin = User::factory()->create(['role' => Role::SuperAdmin, 'is_active' => true]);
        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/admin/users', [
            'name' => 'Wali Uji', 'email' => 'wali-uji@example.test',
            'password' => 'password-uji', 'role' => 'wali_kelas',
        ])->assertCreated()->assertJsonPath('data.role', 'wali_kelas');
    }

    public function test_pengaturan_rahasia_ter_mask_dan_tidak_tertimpa_kosong(): void
    {
        $admin = User::factory()->create(['role' => Role::SuperAdmin, 'is_active' => true]);
        $this->actingAs($admin, 'sanctum')->putJson('/api/v1/admin/settings', [
            'key' => 'starsender', 'value' => ['api_key' => 'kunci-rahasia-1234'],
        ])->assertOk()->assertJsonPath('data.starsender.api_key', '••••••••1234');

        $this->actingAs($admin, 'sanctum')->putJson('/api/v1/admin/settings', [
            'key' => 'starsender', 'value' => ['api_key' => '', 'device' => 'utama'],
        ])->assertOk();
        $this->assertSame('kunci-rahasia-1234',
            Setting::where('key', 'starsender')->first()->value['api_key']);
    }

    public function test_profil_ganti_password(): void
    {
        $user = User::factory()->create(['role' => Role::Member, 'is_active' => true]);
        $this->actingAs($user, 'sanctum')->putJson('/api/v1/profile/password', [
            'current_password' => 'password',
            'password' => 'password-baru',
            'password_confirmation' => 'password-baru',
        ])->assertOk();
    }
}
