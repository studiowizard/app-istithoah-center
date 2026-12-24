<?php

namespace App\Modules\Kelas\Http\Controllers;

use App\Enums\Role;
use App\Http\Controllers\Api\CrudController;
use App\Models\CourseClass;
use App\Models\Rombongan;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClassController extends CrudController
{
    protected string $model = CourseClass::class;
    protected array $rules = ['name'=>'required|string','type'=>'nullable|in:paket,intensif','pillar'=>'nullable|in:wal_aafiyah,bilbarokah,fii_amanillah,al_mabrur','focus'=>'nullable|string','mentor'=>'required|string|max:255','rombongan_id'=>'nullable|exists:rombongan,id','capacity'=>'nullable|integer|min:1','schedule'=>'nullable|string','location'=>'nullable|string','status'=>'nullable|string',];
    protected array $with = ['members','sessions'];

    /** Kelas lama tanpa wali tetap bisa diubah, tetapi wali tidak boleh dikosongkan. */
    protected function updateRules(Request $request, Model $item): ?array
    {
        return collect($this->rules)->map(fn ($r) => 'sometimes|'.$r)->all();
    }

    /** Bila wali kosong dan rombongan dipilih, ambil wali kelas rombongan itu. */
    private function fillMentorFromRombongan(Request $request): void
    {
        if (trim((string) $request->input('mentor')) === '' && $request->filled('rombongan_id')) {
            $wali = Rombongan::find($request->input('rombongan_id'))?->wali_kelas;
            if ($wali) {
                $request->merge(['mentor' => $wali]);
            }
        }
    }

    public function store(Request $request): JsonResponse
    {
        $this->fillMentorFromRombongan($request);
        return parent::store($request);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $this->fillMentorFromRombongan($request);
        return parent::update($request, $id);
    }

    /** Pilihan wali kelas/pendamping: akun Wali Kelas aktif + nama yang sudah terpakai. */
    public function waliOptions(): JsonResponse
    {
        $accounts = User::where('role', Role::WaliKelas)->where('is_active', true)
            ->orderBy('name')->pluck('name');
        $used = CourseClass::whereNotNull('mentor')->where('mentor', '!=', '')
            ->distinct()->orderBy('mentor')->pluck('mentor')
            ->merge(Rombongan::whereNotNull('wali_kelas')->where('wali_kelas', '!=', '')
                ->distinct()->pluck('wali_kelas'));
        $names = $accounts->merge($used)->map(fn ($n) => trim($n))->filter()->unique()->values();

        return response()->json(['data' => $names->map(fn ($n) => [
            'value' => $n,
            'label' => $accounts->contains($n) ? $n.' (akun Wali Kelas)' : $n,
        ])]);
    }
}
