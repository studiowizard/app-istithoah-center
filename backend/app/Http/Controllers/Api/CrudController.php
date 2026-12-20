<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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

    public function index(Request $request): JsonResponse
    {
        $q = $this->model::query()->with($this->with)->latest('id');
        if ($search = $request->query('search')) {
            $q->where('name', 'like', "%{$search}%");
        }
        return response()->json(['data' => $q->paginate(50)]);
    }

    public function store(Request $request): JsonResponse
    {
        $item = $this->model::create($request->validate($this->rules));
        return response()->json(['data' => $item->load($this->with)], 201);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => $this->model::with($this->with)->findOrFail($id)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = $this->model::findOrFail($id);
        $rules = collect($this->rules)->map(fn ($r) => is_string($r) ? 'sometimes|'.$r : $r)->all();
        $item->update($request->validate($rules));
        return response()->json(['data' => $item->load($this->with)]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->model::findOrFail($id)->delete();
        return response()->json(['message' => 'Data dihapus.']);
    }
}
