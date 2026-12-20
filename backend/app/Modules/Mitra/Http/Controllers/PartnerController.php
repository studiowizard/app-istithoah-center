<?php

namespace App\Modules\Mitra\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\Partner;

class PartnerController extends CrudController
{
    protected string $model = Partner::class;
    protected array $rules = ['name'=>'required|string','tier'=>'required|in:rs,klinik,praktek_dokter','address'=>'nullable|string','kecamatan'=>'nullable|string','pic'=>'nullable|string','phone'=>'nullable|string','services'=>'nullable|string','service_hours'=>'nullable|string','cooperation_status'=>'nullable|in:calon,pembahasan,aktif,nonaktif','notes'=>'nullable|string'];
    protected array $with = [];
}
