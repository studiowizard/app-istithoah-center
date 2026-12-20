<?php

namespace App\Modules\Keuangan;

use App\Models\Invoice;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * QRIS via Sumopod Managed Payment (modular: gateway lain tinggal
 * menambah service serupa). API key dari .env.
 */
class SumopodPaymentService
{
    public function createQrisPayment(Invoice $invoice): string
    {
        $key = config('istithoah.sumopod_payment.api_key');
        if (! $key) {
            throw new RuntimeException('Sumopod Payment belum dikonfigurasi (SUMOPOD_PAYMENT_API_KEY).');
        }
        $base = config('istithoah.sumopod_payment.mode') === 'live'
            ? 'https://api-pay.sumopod.com'
            : 'https://api-pay-sandbox.sumopod.com';
        $res = Http::withHeaders(['X-Api-Key' => $key])
            ->post($base.'/api/v1/payments', [
                'order_id' => $invoice->invoice_number,
                'amount' => (int) $invoice->total,
                'currency' => 'IDR',
                'expires_in_hours' => 24,
                'payment_method_type_code' => 'QRIS',
            ])->throw()->json();
        $url = $res['payment_link_url'] ?? data_get($res, 'data.payment_link_url');
        if (! $url) {
            throw new RuntimeException('Sumopod tidak mengembalikan payment_link_url.');
        }
        $invoice->update([
            'provider' => 'sumopod', 'payment_link_url' => $url,
            'status' => 'menunggu_pembayaran',
        ]);
        return $url;
    }
}
