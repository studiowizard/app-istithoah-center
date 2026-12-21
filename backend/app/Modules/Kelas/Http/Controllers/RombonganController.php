<?php

namespace App\Modules\Kelas\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\Rombongan;

class RombonganController extends CrudController
{
    protected string $model = Rombongan::class;
    protected array $rules = ['name'=>'required|string','code'=>'nullable|string','wali_kelas'=>'nullable|string','kecamatan'=>'nullable|string','kbihu'=>'nullable|string','estimated_departure_year'=>'nullable|integer','capacity'=>'nullable|integer|min:1','schedule'=>'nullable|string','location'=>'nullable|string','status'=>'nullable|string','service_package'=>'nullable|in:basic,plus,premium'];
    protected array $with = ['members'];
}
