<?php

namespace App\Modules\Notifikasi;

use Illuminate\Support\Facades\Http;
use RuntimeException;

/** Pengirim WhatsApp via Starsender. API key dari .env, tidak pernah di-commit. */
class StarsenderService
{
    public function sendText(string $to, string $body): void
    {
        $key = config('istithoah.starsender.api_key');
        if (! $key) {
            throw new RuntimeException('Starsender belum dikonfigurasi (STARSENDER_API_KEY).');
        }
        $number = preg_replace('/\D+/', '', $to);
        if (str_starts_with($number, '0')) {
            $number = '62'.substr($number, 1);
        }
        Http::withHeaders(['Authorization' => $key])
            ->post(rtrim(config('istithoah.starsender.base_url'), '/').'/api/send', [
                'messageType' => 'text', 'to' => $number, 'body' => $body,
            ])->throw();
    }
}
