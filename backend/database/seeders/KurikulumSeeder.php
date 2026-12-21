<?php

namespace Database\Seeders;

use App\Models\ClassSession;
use App\Models\CourseClass;
use Illuminate\Database\Seeder;

/**
 * Template kurikulum 10 agenda: assessment awal, 7 pertemuan kelas
 * (WAL 'AAFIYAH 2, BILBAROKAH 1, FII AMANILLAH 1, AL MABRUR 3),
 * simulasi terpadu, evaluasi akhir.
 * Hanya mengisi kelas yang belum punya jadwal; jadwal yang sudah ada
 * (termasuk produksi) tidak dihapus atau diubah.
 */
class KurikulumSeeder extends Seeder
{
    public function run(): void
    {
        $agenda = config('istithoah.curriculum.agenda', []);
        foreach (CourseClass::all() as $class) {
            if (ClassSession::where('class_id', $class->id)->exists()) {
                continue;
            }
            foreach ($agenda as $item) {
                ClassSession::create([
                    'class_id' => $class->id,
                    'sequence' => $item['sequence'],
                    'pillar' => $item['pillar'],
                    'title' => $item['title'],
                    'instructor' => $item['instructor'],
                    'status' => 'terjadwal',
                ]);
            }
        }
    }
}
