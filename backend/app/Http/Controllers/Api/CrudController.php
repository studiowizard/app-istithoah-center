<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** CRUD JSON sederhana; subclass menentukan model + aturan validasi. */
abstract class CrudController extends Controller
{
    /** @var class-string<Model> */
    protected string $model;
    protected array $rules = [];
    protected array $with = [];

    /** Batasi query daftar untuk peran tertentu (mis. mitra fasyankes). */
    protected function scopeIndex(Request $request, Builder $query): Builder
    {
        return $query;
    }

    /** Tolak akses ke satu data di luar kewenangan peran tertentu. */
    protected function authorizeItem(Request $request, Model $item): void
    {
    }

    /** Aturan validasi saat membuat data; null berarti memakai $rules. */
    protected function storeRules(Request $request): ?array
    {
        return null;
    }

    /** Aturan validasi saat mengubah data; null berarti memakai $rules. */
    protected function updateRules(Request $request, Model $item): ?array
    {
        return null;
    }

    public function index(Request $request): JsonResponse
    {
        $q = $this->scopeIndex($request, $this->model::query()->with($this->with)->latest('id'));
        if ($search = $request->query('search')) {
            $q->where('name', 'like', "%{$search}%");
        }
        return response()->json(['data' => $q->paginate(50)]);
    }

    public function store(Request $request): JsonResponse
    {
        $item = $this->model::create($request->validate($this->storeRules($request) ?? $this->rules));
        return response()->json(['data' => $item->load($this->with)], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $item = $this->model::with($this->with)->findOrFail($id);
        $this->authorizeItem($request, $item);
        return response()->json(['data' => $item]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = $this->model::findOrFail($id);
        $this->authorizeItem($request, $item);
        $rules = $this->updateRules($request, $item)
            ?? collect($this->rules)->map(fn ($r) => is_string($r) ? 'sometimes|'.$r : $r)->all();
        $item->update($request->validate($rules));
        return response()->json(['data' => $item->load($this->with)]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $item = $this->model::findOrFail($id);
        $this->authorizeItem($request, $item);
        $item->delete();
        return response()->json(['message' => 'Data dihapus.']);
    }
}
