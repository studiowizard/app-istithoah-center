<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('screenings', function (Blueprint $t) {
            // asesmen_awal (skrining pertama) | skrining_ulang
            $t->string('kind')->default('skrining_ulang')->after('source');
            // Jadwal skrining ulang berikutnya: assessed_at + 6 bulan.
            $t->date('next_due_at')->nullable()->after('assessed_at');
        });

        // Backfill data lama: skrining pertama tiap member = asesmen awal,
        // jadwal ulang = tanggal asesmen + 6 bulan.
        $seen = [];
        foreach (DB::table('screenings')->orderBy('id')->get(['id', 'member_id', 'assessed_at', 'created_at']) as $row) {
            $assessed = $row->assessed_at ?: substr((string) $row->created_at, 0, 10);
            DB::table('screenings')->where('id', $row->id)->update([
                'kind' => isset($seen[$row->member_id]) ? 'skrining_ulang' : 'asesmen_awal',
                'next_due_at' => date('Y-m-d', strtotime($assessed.' +6 months')),
            ]);
            $seen[$row->member_id] = true;
        }
    }

    public function down(): void
    {
        Schema::table('screenings', function (Blueprint $t) {
            $t->dropColumn(['kind', 'next_due_at']);
        });
    }
};
