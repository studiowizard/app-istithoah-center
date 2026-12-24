<?php

namespace App\Modules\Member\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\Member;

class MemberController extends CrudController
{
    protected string $model = Member::class;
    protected array $rules = ['name'=>'required|string|max:255','member_number'=>'nullable|string|unique:members,member_number','portion_number'=>'nullable|string','whatsapp'=>'nullable|string','email'=>'nullable|email','kecamatan'=>'nullable|string','kbihu'=>'nullable|string','risk_level'=>'nullable|in:rendah,sedang,tinggi,belum_dinilai','estimated_departure_year'=>'nullable|integer','rombongan_id'=>'nullable|exists:rombongan,id','card_status'=>'nullable|in:belum,sudah,perlu_cetak_ulang','status'=>'nullable|string','old_group'=>'nullable|string|max:255','blood_type'=>'nullable|string|max:10','emergency_contact'=>'nullable|string|max:255','notes'=>'nullable|string','service_package'=>'nullable|in:basic,plus,premium','birth_date'=>'nullable|date|before_or_equal:today'];
    protected array $with = ['rombongan'];

    public function store(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $data = $request->validate($this->rules);
        $data['member_number'] ??= 'IC-'.now()->year.'-'.str_pad((string) (\App\Models\Member::count() + 1), 4, '0', STR_PAD_LEFT);
        return response()->json(['data' => \App\Models\Member::create($data)], 201);
    }

    /** Unggah foto peserta (dipakai IC Card); kartu tercetak ditandai perlu cetak ulang. */
    public function uploadPhoto(\Illuminate\Http\Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $request->validate(['photo' => 'required|image|max:5120']);
        $member = \App\Models\Member::findOrFail($id);
        $path = $request->file('photo')->store('members', 'public');
        $member->photo_path = $path;
        if ($member->card_status === 'sudah') $member->card_status = 'perlu_cetak_ulang';
        $member->save();
        return response()->json(['data' => $member->load('rombongan')]);
    }
}
