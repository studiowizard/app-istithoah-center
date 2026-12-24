<?php

namespace App\Modules\Pengaturan\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Setting;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Pengaturan (Umum/SSO/Starsender/SMTP/Sumopod Payment), Jejak Audit, transaksi. Khusus Super Admin. */
class SettingsController extends Controller
{
    /** Kunci pengaturan yang boleh disimpan dari dashboard. */
    private const KEYS = [
        'umum', 'sso_google', 'starsender', 'email_smtp', 'sumopod_payment', 'tarif', 'zakat',
    ];

    /** Field rahasia: ditampilkan ter-mask, tidak ditimpa bila dikirim kosong/ter-mask. */
    private const SECRET_FIELDS = ['api_key', 'password', 'client_secret'];

    public function index(): JsonResponse
    {
        $data = [];
        foreach (self::KEYS as $key) {
            $value = Setting::where('key', $key)->value('value');
            $value = is_string($value) ? json_decode($value, true) : $value;
            $data[$key] = $this->mask(is_array($value) ? $value : []);
        }
        $data['tarif'] = array_merge(config('istithoah.tariffs'), $data['tarif']);
        $data['zakat'] = array_merge(config('istithoah.zakat'), $data['zakat']);
        $data['google_client_id_configured'] = (bool) config('istithoah.google.client_id');
        return response()->json(['data' => $data]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'key' => 'required|in:'.implode(',', self::KEYS),
            'value' => 'required|array',
        ]);
        $existing = Setting::where('key', $data['key'])->value('value');
        $existing = is_string($existing) ? (json_decode($existing, true) ?: []) : ($existing ?: []);
        $value = array_merge(is_array($existing) ? $existing : [], $data['value']);
        foreach (self::SECRET_FIELDS as $field) {
            if (array_key_exists($field, $data['value'])
                && ($data['value'][$field] === '' || $data['value'][$field] === null
                    || str_contains((string) $data['value'][$field], '••'))) {
                if (isset($existing[$field])) {
                    $value[$field] = $existing[$field];
                } else {
                    unset($value[$field]);
                }
            }
        }
        Setting::updateOrCreate(['key' => $data['key']], ['value' => $value]);
        AuditLog::create([
            'user_id' => $request->user()->id, 'role' => $request->user()->role->value,
            'action' => 'pengaturan_diubah:'.$data['key'], 'subject_type' => 'setting',
            'ip_address' => $request->ip(), 'created_at' => now(),
        ]);
        return response()->json(['data' => [$data['key'] => $this->mask($value)]]);
    }

    /** Harga emas/beras & takaran fitrah untuk kalkulator zakat (semua peran login). */
    public function zakatSettings(): JsonResponse
    {
        $value = Setting::where('key', 'zakat')->value('value');
        $value = is_string($value) ? (json_decode($value, true) ?: []) : ($value ?: []);
        return response()->json(['data' => array_merge(config('istithoah.zakat'), is_array($value) ? $value : [])]);
    }

    public function auditLogs(Request $request): JsonResponse
    {
        $limit = min((int) $request->query('limit', 10), 200);
        $offset = (int) $request->query('offset', 0);
        return response()->json(['data' => [
            'total' => AuditLog::count(),
            'items' => AuditLog::with('user:id,name')->latest('id')
                ->skip($offset)->take($limit)->get(),
        ]]);
    }

    public function transactions(): JsonResponse
    {
        return response()->json(['data' => Transaction::with('member:id,name,member_number')
            ->latest('id')->paginate(100)]);
    }

    public function storeTransaction(Request $request): JsonResponse
    {
        $data = $request->validate([
            'member_id' => 'nullable|exists:members,id',
            'invoice_id' => 'nullable|exists:invoices,id',
            'type' => 'required|in:paket_kelas,ic_card,registration_fee,referral_fee,subsidi,lainnya,'
                .'zakat_maal,zakat_penghasilan,zakat_fitrah,infaq,sedekah',
            'amount' => 'required|integer',
            'direction' => 'nullable|in:masuk,keluar',
            'description' => 'nullable|string',
            'occurred_at' => 'nullable|date',
        ]);
        return response()->json(['data' => Transaction::create($data)], 201);
    }

    private function mask(array $value): array
    {
        foreach (self::SECRET_FIELDS as $field) {
            if (! empty($value[$field])) {
                $value[$field] = '••••••••'.substr((string) $value[$field], -4);
            }
        }
        return $value;
    }
}
