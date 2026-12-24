<?php

namespace App\Modules\Layanan\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Modules\Layanan\Http\Controllers\Concerns\PartnerScoped;
use App\Models\ServiceQueue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QueueController extends CrudController
{
    use PartnerScoped;

    protected string $model = ServiceQueue::class;
    protected array $rules = ['member_id'=>'required|exists:members,id','partner_id'=>'nullable|exists:partners,id','service_type'=>'required|string','scheduled_date'=>'required|date','session_time'=>'nullable|string','location'=>'nullable|string','status'=>'nullable|string'];
    protected array $with = ['member.latestScreening', 'partner'];

    /** Antrean pelayanan terurut skala prioritas screening member (Prioritas 1 dulu),
     *  lalu tanggal jadwal dan nomor antrean. Antrean selesai/batal di belakang. */
    public function index(Request $request): JsonResponse
    {
        $q = $this->scopeIndex($request, ServiceQueue::with($this->with));
        if ($search = $request->query('search')) $q->where('service_type', 'like', "%{$search}%");
        $queue = $q->get()->sortBy(fn ($item) => [
            in_array($item->status, ['selesai', 'batal', 'tidak_hadir'], true) ? 1 : 0,
            ($item->member?->priority_level ?? 0) === 0 ? 5 : $item->member->priority_level,
            $item->member?->service_priority['lowest_score'] ?? 999,
            (string) $item->scheduled_date,
            (string) $item->queue_number,
            $item->id,
        ])->values();
        return response()->json(['data' => $queue]);
    }
}
