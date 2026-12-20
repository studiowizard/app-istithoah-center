<?php

namespace App\Enums;

enum Role: string
{
    case SuperAdmin = 'super_admin';
    case WaliKelas = 'wali_kelas';
    case TenagaKesehatan = 'tenaga_kesehatan';
    case Pimpinan = 'pimpinan';
    case Member = 'member';
    case MitraFasyankes = 'mitra_fasyankes';
    case MitraLintasSektor = 'mitra_lintas_sektor';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Admin',
            self::WaliKelas => 'Wali Kelas/Pendamping',
            self::TenagaKesehatan => 'Tenaga Kesehatan',
            self::Pimpinan => 'Pimpinan',
            self::Member => 'Member',
            self::MitraFasyankes => 'Mitra Fasyankes',
            self::MitraLintasSektor => 'Mitra Lintas Sektor',
        };
    }
}
