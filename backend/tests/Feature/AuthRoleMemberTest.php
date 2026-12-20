<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Member;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthRoleMemberTest extends TestCase
{
    use RefreshDatabase;

    private function user(Role $role): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => true]);
    }

    public function test_login_email_password_mengembalikan_token(): void
    {
        $user = User::factory()->create(['role' => Role::SuperAdmin]);
        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email, 'password' => 'password',
        ])->assertOk()->assertJsonStructure(['token', 'user' => ['role']]);
    }

    public function test_login_password_salah_ditolak(): void
    {
        $user = User::factory()->create();
        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email, 'password' => 'salah',
        ])->assertStatus(422);
    }

    public function test_tenaga_kesehatan_tidak_bisa_tambah_member(): void
    {
        $this->actingAs($this->user(Role::TenagaKesehatan), 'sanctum')
            ->postJson('/api/v1/members', ['name' => 'Uji'])
            ->assertForbidden();
    }

    public function test_wali_kelas_bisa_tambah_member_dan_nomor_otomatis(): void
    {
        $this->actingAs($this->user(Role::WaliKelas), 'sanctum')
            ->postJson('/api/v1/members', ['name' => 'Peserta Uji'])
            ->assertCreated()
            ->assertJsonPath('data.member_number', 'IC-'.now()->year.'-0001');
    }

    public function test_pimpinan_hanya_ringkasan_agregat(): void
    {
        Member::create(['member_number' => 'IC-2027-0001', 'name' => 'Peserta Uji']);
        $pimpinan = $this->user(Role::Pimpinan);
        $this->actingAs($pimpinan, 'sanctum')
            ->getJson('/api/v1/dashboard/summary')->assertOk()
            ->assertJsonPath('data.members', 1);
        $this->actingAs($pimpinan, 'sanctum')
            ->getJson('/api/v1/members')->assertForbidden();
    }

    public function test_rapor_tenaga_kesehatan_hanya_wal_aafiyah(): void
    {
        $member = Member::create(['member_number' => 'IC-2027-0001', 'name' => 'Peserta Uji']);
        $this->actingAs($this->user(Role::TenagaKesehatan), 'sanctum')
            ->postJson('/api/v1/report-cards', [
                'member_id' => $member->id, 'period' => '2027-01',
                'score_wal_aafiyah' => 80, 'score_bilbarokah' => 90,
            ])->assertCreated()
            ->assertJsonPath('data.score_wal_aafiyah', 80)
            ->assertJsonPath('data.score_bilbarokah', null);
    }

    public function test_tanpa_login_ditolak(): void
    {
        $this->getJson('/api/v1/members')->assertUnauthorized();
    }
}
