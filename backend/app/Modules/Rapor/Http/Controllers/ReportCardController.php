<?php

namespace App\Modules\Rapor\Http\Controllers;

use App\Enums\Role;
use App\Http\Controllers\Api\CrudController;
use App\Models\ReportCard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportCardController extends CrudController
{
    protected string $model = ReportCard::class;
    protected array $with = ['member'];
    protected array $rules = [
        'member_id' => 'required|exists:members,id', 'period' => 'required|string',
        'assessed_at' => 'nullable|date',
        'score_wal_aafiyah' => 'nullable|integer|min:0|max:100',
        'score_bilbarokah' => 'nullable|integer|min:0|max:100',
        'score_fii_amanillah' => 'nullable|integer|min:0|max:100',
        'score_al_mabrur' => 'nullable|integer|min:0|max:100',
        'recommendation' => 'nullable|string', 'assessor' => 'nullable|string',
        'notes' => 'nullable|string',
    ];

    /** Tenaga Kesehatan hanya mengisi WAL 'AAFIYAH; pilar lain terkunci. */
    private function guardPillars(Request $request, array $data): array
    {
        if ($request->user()->role === Role::TenagaKesehatan) {
            unset($data['score_bilbarokah'], $data['score_fii_amanillah'], $data['score_al_mabrur']);
        }
        return $data;
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->guardPillars($request, $request->validate($this->rules));
        return response()->json(['data' => ReportCard::create($data)], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = ReportCard::findOrFail($id);
        $rules = collect($this->rules)->map(fn ($r) => 'sometimes|'.$r)->all();
        $item->update($this->guardPillars($request, $request->validate($rules)));
        return response()->json(['data' => $item]);
    }
}
