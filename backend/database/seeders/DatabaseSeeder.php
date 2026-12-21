<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\Partner;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    /** Hanya peran + mitra awal RS PMC. Tanpa akun demo/password/data member. */
    public function run(): void
    {
        foreach (Role::cases() as $role) {
            DB::table('roles')->updateOrInsert(
                ['slug' => $role->value],
                ['label' => $role->label(), 'updated_at' => now(), 'created_at' => now()],
            );
        }

        Partner::updateOrCreate(
            ['name' => 'RS Priscilla Medical Center (RS PMC)'],
            [
                'tier' => 'rs',
                'address' => 'Jalan Raya Maos–Sampang, Desa Karangtengah, Kecamatan Sampang, Kabupaten Cilacap, Jawa Tengah 53273',
                'kecamatan' => 'Sampang',
                'cooperation_status' => 'aktif',
            ],
        );
        $this->call(KurikulumSeeder::class);
    }
}
