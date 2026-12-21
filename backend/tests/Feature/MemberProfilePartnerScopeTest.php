<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Member;
use App\Models\Partner;
use App\Models\Referral;
use App\Models\ServiceQueue;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MemberProfilePartnerScopeTest extends TestCase
{
    use RefreshDatabase;

    private function user(Role $role, array $attributes = []): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => true] + $attributes);
    }

    public function test_member_menyimpan_field_profil_tambahan(): void
    {
        $admin = $this->user(Role::SuperAdmin);

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/v1/members', [
            'name' => 'Peserta Uji',
            'old_group' => 'Kelas A',
            'blood_type' => 'O+',
            'emergency_contact' => 'Keluarga Uji',
            'notes' => 'Catatan uji',
        ])->assertCreated()
            ->assertJsonPath('data.old_group', 'Kelas A')
            ->assertJsonPath('data.blood_type', 'O+')
            ->assertJsonPath('data.emergency_contact', 'Keluarga Uji')
            ->assertJsonPath('data.notes', 'Catatan uji');

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/v1/members/'.$response->json('data.id'), ['blood_type' => 'AB'])
            ->assertOk()->assertJsonPath('data.blood_type', 'AB');
    }

    public function test_paket_layanan_member_kelas_rombongan(): void
    {
        $admin = $this->user(Role::SuperAdmin);
        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/members', [
            'name' => 'Peserta Paket', 'service_package' => 'plus',
        ])->assertCreated()->assertJsonPath('data.service_package', 'plus');
        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/members', [
            'name' => 'Peserta Salah', 'service_package' => 'gold',
        ])->assertUnprocessable();
        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/rombongan', [
            'name' => 'Rombongan Paket', 'service_package' => 'basic',
        ])->assertCreated()->assertJsonPath('data.service_package', 'basic');
        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/classes', [
            'name' => 'Kelas Paket', 'service_package' => 'premium',
        ])->assertCreated()->assertJsonPath('data.service_package', 'premium');
    }

    public function test_mitra_hanya_melihat_dan_mengubah_antrean_rujukan_miliknya(): void
    {
        $member = Member::create(['member_number' => 'IC-2027-0001', 'name' => 'Peserta Uji']);
        $mine = Partner::create(['name' => 'Mitra Saya', 'tier' => 'rs']);
        $other = Partner::create(['name' => 'Mitra Lain', 'tier' => 'klinik']);
        $mitra = $this->user(Role::MitraFasyankes, ['partner_id' => $mine->id]);

        $myQueue = ServiceQueue::create([
            'member_id' => $member->id, 'partner_id' => $mine->id,
            'service_type' => 'ckg', 'scheduled_date' => '2027-01-10', 'status' => 'terdaftar',
        ]);
        $otherQueue = ServiceQueue::create([
            'member_id' => $member->id, 'partner_id' => $other->id,
            'service_type' => 'ckg', 'scheduled_date' => '2027-01-10', 'status' => 'terdaftar',
        ]);
        $myReferral = Referral::create([
            'member_id' => $member->id, 'partner_id' => $mine->id,
            'reason_category' => 'kontrol', 'status' => 'dibuat',
        ]);
        $otherReferral = Referral::create([
            'member_id' => $member->id, 'partner_id' => $other->id,
            'reason_category' => 'kontrol', 'status' => 'dibuat',
        ]);

        $this->actingAs($mitra, 'sanctum')->getJson('/api/v1/queue')
            ->assertOk()->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.id', $myQueue->id);
        $this->actingAs($mitra, 'sanctum')->getJson('/api/v1/referrals')
            ->assertOk()->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.id', $myReferral->id);

        $this->actingAs($mitra, 'sanctum')->getJson('/api/v1/queue/'.$otherQueue->id)->assertForbidden();
        $this->actingAs($mitra, 'sanctum')->getJson('/api/v1/referrals/'.$otherReferral->id)->assertForbidden();

        $this->actingAs($mitra, 'sanctum')
            ->putJson('/api/v1/queue/'.$myQueue->id, ['status' => 'dipanggil', 'partner_id' => $other->id])
            ->assertOk()->assertJsonPath('data.status', 'dipanggil')
            ->assertJsonPath('data.partner_id', $mine->id);
        $this->actingAs($mitra, 'sanctum')
            ->putJson('/api/v1/referrals/'.$myReferral->id, ['status' => 'terjadwal', 'result' => 'Kontrol ulang'])
            ->assertOk()->assertJsonPath('data.status', 'terjadwal')
            ->assertJsonPath('data.result', 'Kontrol ulang');
        $this->actingAs($mitra, 'sanctum')
            ->putJson('/api/v1/queue/'.$otherQueue->id, ['status' => 'selesai'])->assertForbidden();
        $this->actingAs($mitra, 'sanctum')
            ->putJson('/api/v1/referrals/'.$otherReferral->id, ['status' => 'selesai'])->assertForbidden();

        $this->actingAs($mitra, 'sanctum')->postJson('/api/v1/queue', [
            'member_id' => $member->id, 'partner_id' => $mine->id,
            'service_type' => 'ckg', 'scheduled_date' => '2027-01-11',
        ])->assertForbidden();
        $this->actingAs($mitra, 'sanctum')->deleteJson('/api/v1/referrals/'.$myReferral->id)->assertForbidden();

        $admin = $this->user(Role::SuperAdmin);
        $this->actingAs($admin, 'sanctum')->getJson('/api/v1/queue')
            ->assertOk()->assertJsonCount(2, 'data.data');
        $this->actingAs($admin, 'sanctum')->getJson('/api/v1/referrals')
            ->assertOk()->assertJsonCount(2, 'data.data');
    }
}
