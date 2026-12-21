<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Impor data dashboard Muse ke Laravel. Idempoten (updateOrInsert kunci alami).
 * Password demo dari env MIGRATION_DEMO_PASSWORD; akun non-demo dibuat dengan
 * password acak tak diketahui (perlu reset). Secret integrasi tidak diimpor.
 */
class MigrasiDashboardMuseSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(file_get_contents(database_path('data/migrasi-dashboard-muse.json')), true);
        $now = now();

        foreach ($data['rombongan'] ?? [] as $r) {
            $pkg = $r['service_package'] ?? null; unset($r['service_package']);
            DB::table('rombongan')->updateOrInsert(['name' => $r['name']], $this->stamp($r, $now));
            $this->fillPackageIfEmpty('rombongan', 'name', $r['name'], $pkg);
        }
        $rombonganId = DB::table('rombongan')->pluck('id', 'name');

        foreach ($data['partners'] ?? [] as $p) {
            DB::table('partners')->updateOrInsert(['name' => $p['name']], $this->stamp($p, $now));
        }
        $partnerId = DB::table('partners')->pluck('id', 'name');

        foreach ($data['members'] ?? [] as $m) {
            // Field CSV/JSON dipetakan ke kolom members; nama lama
            // legacy_group menjadi old_group (Kelompok Lama).
            $row = array_intersect_key($m, array_flip([
                'member_number', 'name', 'portion_number', 'whatsapp', 'email',
                'kecamatan', 'kbihu', 'risk_level', 'estimated_departure_year',
                'card_status', 'card_valid_until', 'status',
                'blood_type', 'emergency_contact', 'notes',
            ]));
            $row['old_group'] = $m['old_group'] ?? $m['legacy_group'] ?? null;
            $row['rombongan_id'] = isset($m['rombongan_name']) ? ($rombonganId[$m['rombongan_name']] ?? null) : null;
            DB::table('members')->updateOrInsert(['member_number' => $m['member_number']], $this->stamp($row, $now));
            // Paket layanan yang sudah dipilih petugas tidak ditimpa seeder.
            $this->fillPackageIfEmpty('members', 'member_number', $m['member_number'], $m['service_package'] ?? null);
            if (!empty($m['photo_base64'])) {
                $ext = $m['photo_ext'] ?? 'jpg';
                $path = 'members/' . $m['member_number'] . '.' . $ext;
                \Illuminate\Support\Facades\Storage::disk('public')->put($path, base64_decode($m['photo_base64']));
                DB::table('members')->where('member_number', $m['member_number'])->update(['photo_path' => $path]);
            }
        }
        $memberId = DB::table('members')->pluck('id', 'member_number');

        foreach ($data['classes'] ?? [] as $c) {
            $members = $c['member_numbers'] ?? [];
            $row = $c;
            $pkg = $c['service_package'] ?? null;
            unset($row['member_numbers'], $row['rombongan_name'], $row['service_package']);
            $row['rombongan_id'] = isset($c['rombongan_name']) ? ($rombonganId[$c['rombongan_name']] ?? null) : null;
            DB::table('classes')->updateOrInsert(['name' => $c['name']], $this->stamp($row, $now));
            $this->fillPackageIfEmpty('classes', 'name', $c['name'], $pkg);
            $classId = DB::table('classes')->where('name', $c['name'])->value('id');
            foreach ($members as $num) {
                if (isset($memberId[$num])) {
                    DB::table('class_members')->updateOrInsert(
                        ['class_id' => $classId, 'member_id' => $memberId[$num]],
                        ['created_at' => $now, 'updated_at' => $now],
                    );
                }
            }
        }
        $classIdByName = DB::table('classes')->pluck('id', 'name');

        foreach ($data['sessions'] ?? [] as $s) {
            $row = $s;
            $row['class_id'] = $classIdByName[$s['class_name']] ?? null;
            unset($row['class_name']);
            if (!$row['class_id']) continue;
            DB::table('class_sessions')->updateOrInsert(
                ['class_id' => $row['class_id'], 'sequence' => $s['sequence'] ?? null, 'title' => $s['title']],
                $this->stamp($row, $now),
            );
        }

        foreach ($data['attendance'] ?? [] as $a) {
            $sessionId = DB::table('class_sessions')
                ->where('class_id', $classIdByName[$a['class_name']] ?? 0)
                ->where('sequence', $a['sequence'] ?? null)->value('id');
            if (!$sessionId || !isset($memberId[$a['member_number']])) continue;
            DB::table('attendance')->updateOrInsert(
                ['session_id' => $sessionId, 'member_id' => $memberId[$a['member_number']]],
                $this->stamp(['status' => $a['status'] ?? 'hadir', 'checked_in_at' => $a['checked_in_at'] ?? null, 'method' => $a['method'] ?? 'manual'], $now),
            );
        }

        foreach ($data['reports'] ?? [] as $r) {
            if (!isset($memberId[$r['member_number']])) continue;
            $row = $r; $row['member_id'] = $memberId[$r['member_number']]; unset($row['member_number']);
            DB::table('report_cards')->updateOrInsert(
                ['member_id' => $row['member_id'], 'period' => $r['period']],
                $this->stamp($row, $now),
            );
        }

        foreach ($data['queue'] ?? [] as $q) {
            if (!isset($memberId[$q['member_number']])) continue;
            $row = $q; $row['member_id'] = $memberId[$q['member_number']];
            $row['partner_id'] = isset($q['partner_name']) ? ($partnerId[$q['partner_name']] ?? null) : null;
            unset($row['member_number'], $row['partner_name']);
            DB::table('service_queue')->updateOrInsert(
                ['member_id' => $row['member_id'], 'service_type' => $q['service_type'], 'scheduled_date' => $q['scheduled_date'], 'queue_number' => $q['queue_number'] ?? null],
                $this->stamp($row, $now),
            );
        }

        foreach ($data['referrals'] ?? [] as $r) {
            if (!isset($memberId[$r['member_number']]) || !isset($partnerId[$r['partner_name'] ?? ''])) continue;
            $row = $r; $row['member_id'] = $memberId[$r['member_number']]; $row['partner_id'] = $partnerId[$r['partner_name']];
            unset($row['member_number'], $row['partner_name']);
            DB::table('referrals')->updateOrInsert(
                ['member_id' => $row['member_id'], 'partner_id' => $row['partner_id'], 'referred_at' => $r['referred_at'] ?? null, 'reason_category' => $r['reason_category'] ?? null],
                $this->stamp($row, $now),
            );
        }

        foreach ($data['invoices'] ?? [] as $i) {
            if (!isset($memberId[$i['member_number']])) continue;
            $row = $i; $row['member_id'] = $memberId[$i['member_number']]; unset($row['member_number']);
            if (is_array($row['components'] ?? null)) $row['components'] = json_encode($row['components']);
            DB::table('invoices')->updateOrInsert(['invoice_number' => $i['invoice_number']], $this->stamp($row, $now));
        }
        $invoiceId = DB::table('invoices')->pluck('id', 'invoice_number');

        foreach ($data['transactions'] ?? [] as $t) {
            $row = $t;
            $row['member_id'] = isset($t['member_number']) ? ($memberId[$t['member_number']] ?? null) : null;
            $row['invoice_id'] = isset($t['invoice_number']) ? ($invoiceId[$t['invoice_number']] ?? null) : null;
            unset($row['member_number'], $row['invoice_number']);
            DB::table('transactions')->updateOrInsert(
                ['member_id' => $row['member_id'], 'type' => $t['type'], 'amount' => $t['amount'], 'occurred_at' => $t['occurred_at'] ?? null, 'description' => $t['description'] ?? null],
                $this->stamp($row, $now),
            );
        }

        // Catatan pendamping: belum ada tabel member_notes di skema Laravel;
        // simpan sebagai audit log agar tidak hilang.
        foreach ($data['member_notes'] ?? [] as $n) {
            if (!isset($memberId[$n['member_number']])) continue;
            DB::table('audit_logs')->updateOrInsert(
                ['action' => 'catatan_pendamping_migrasi', 'subject_type' => 'member', 'subject_id' => $memberId[$n['member_number']], 'created_at' => $n['created_at'] ?? $now],
                ['role' => $n['author_role'] ?? null],
            );
        }

        foreach ($data['settings'] ?? [] as $key => $value) {
            DB::table('settings')->updateOrInsert(['key' => $key],
                ['value' => json_encode($value), 'created_at' => $now, 'updated_at' => $now]);
        }

        // Bersihkan akun awal VPS yang username-nya tidak sama dengan Muse.
        DB::table('users')->whereIn('email', [
            'admin@istithoahcenter.my.id', 'koordinator@istithoahcenter.my.id',
            'pengampu@istithoahcenter.my.id', 'keuangan@istithoahcenter.my.id',
            'mitra@istithoahcenter.my.id', 'jamaah@istithoahcenter.my.id',
        ])->delete();

        $demoPassword = env('MIGRATION_DEMO_PASSWORD');
        foreach ($data['users'] ?? [] as $u) {
            $existing = DB::table('users')->where('email', $u['email'])->first();
            $row = [
                'name' => $u['name'], 'role' => $u['role'],
                'whatsapp' => $u['whatsapp'] ?? null,
                'member_id' => isset($u['member_number']) ? ($memberId[$u['member_number']] ?? null) : null,
                'partner_id' => isset($u['partner_name']) ? ($partnerId[$u['partner_name']] ?? null) : null,
                'institution' => $u['institution'] ?? null,
                'is_active' => $u['is_active'] ?? true,
                'updated_at' => $now,
            ];
            if (!empty($u['is_demo']) && $demoPassword) {
                $row['password'] = Hash::make($demoPassword);
            } elseif (!$existing) {
                $row['password'] = Hash::make(Str::random(40)); // perlu reset
            }
            if ($existing) {
                DB::table('users')->where('email', $u['email'])->update($row);
            } else {
                DB::table('users')->insert($row + ['email' => $u['email'], 'created_at' => $now]);
            }
        }
    }

    private function fillPackageIfEmpty(string $table, string $key, $value, $package): void
    {
        if (!in_array($package, ['basic', 'plus', 'premium'], true)) return;
        if (!\Illuminate\Support\Facades\Schema::hasColumn($table, 'service_package')) return;
        DB::table($table)->where($key, $value)->whereNull('service_package')
            ->update(['service_package' => $package]);
    }

    private function stamp(array $row, $now): array
    {
        return $row + ['created_at' => $now, 'updated_at' => $now];
    }
}
