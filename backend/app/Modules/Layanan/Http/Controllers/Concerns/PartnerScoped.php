<?php

namespace App\Modules\Layanan\Http\Controllers\Concerns;

use App\Enums\Role;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Penyaringan server untuk peran Mitra Fasyankes: antrean dan rujukan
 * hanya milik partner_id akunnya. Mitra hanya membaca dan mengubah
 * status (rujukan juga hasil/tindak lanjut dan PIC); membuat dan
 * menghapus data tetap kewenangan Super Admin/Tenaga Kesehatan.
 */
trait PartnerScoped
{
    // Controller boleh mendefinisikan protected array $partnerUpdateFields
    // untuk field yang boleh diubah mitra selain status (mis. rujukan:
    // result, pic). Properti itu sengaja tidak dideklarasikan di trait
    // agar tidak konflik dengan definisi di controller.

    private function isPartnerUser(Request $request): bool
    {
        return $request->user()?->role === Role::MitraFasyankes;
    }

    private function partnerId(Request $request): int
    {
        $partnerId = $request->user()?->partner_id;
        abort_if(!$partnerId, 403, 'Akun mitra belum terhubung ke mitra fasyankes.');

        return (int) $partnerId;
    }

    protected function scopeIndex(Request $request, Builder $query): Builder
    {
        if ($this->isPartnerUser($request)) {
            $query->where('partner_id', $this->partnerId($request));
        }

        return $query;
    }

    protected function authorizeItem(Request $request, Model $item): void
    {
        if ($this->isPartnerUser($request)) {
            abort_if((int) $item->partner_id !== $this->partnerId($request), 403,
                'Data ini milik mitra fasyankes lain.');
        }
    }

    protected function storeRules(Request $request): ?array
    {
        abort_if($this->isPartnerUser($request), 403,
            'Mitra fasyankes tidak dapat membuat data ini.');

        return null;
    }

    protected function updateRules(Request $request, Model $item): ?array
    {
        if (!$this->isPartnerUser($request)) {
            return null;
        }

        $fields = array_merge(['status'], $this->partnerUpdateFields ?? []);

        return collect($this->rules)
            ->only($fields)
            ->map(fn ($r) => is_string($r) ? 'sometimes|'.$r : $r)
            ->all();
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        abort_if($this->isPartnerUser($request), 403,
            'Mitra fasyankes tidak dapat menghapus data ini.');

        return parent::destroy($request, $id);
    }
}
