<?php

namespace App\Modules\Sholat;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/** Jadwal sholat Kemenag (Bimas Islam) via MyQuran, di-proxy server. */
class PrayerTimeService
{
    public function today(string $city): array
    {
        return Cache::remember('prayer:'.strtolower($city).':'.now()->toDateString(), 3600, function () use ($city) {
            $base = rtrim(config('istithoah.prayer.base_url'), '/');
            $found = Http::get("$base/sholat/kota/cari/".urlencode($city))->throw()->json('data.0');
            if (! $found) {
                abort(404, 'Kota tidak ditemukan pada data Kemenag.');
            }
            $d = now();
            $schedule = Http::get("$base/sholat/jadwal/{$found['id']}/{$d->year}/{$d->month}/{$d->day}")
                ->throw()->json('data');
            return [
                'city' => $schedule['lokasi'] ?? $found['lokasi'],
                'date' => $d->toDateString(),
                'source' => 'Kemenag (Bimas Islam)',
                'times' => $schedule['jadwal'] ?? [],
            ];
        });
    }
}
