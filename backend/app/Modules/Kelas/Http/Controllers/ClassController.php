<?php

namespace App\Modules\Kelas\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\CourseClass;

class ClassController extends CrudController
{
    protected string $model = CourseClass::class;
    protected array $rules = ['name'=>'required|string','type'=>'nullable|in:paket,intensif','pillar'=>'nullable|in:wal_aafiyah,bilbarokah,fii_amanillah,al_mabrur','focus'=>'nullable|string','mentor'=>'nullable|string','rombongan_id'=>'nullable|exists:rombongan,id','capacity'=>'nullable|integer|min:1','schedule'=>'nullable|string','location'=>'nullable|string','status'=>'nullable|string','service_package'=>'nullable|in:basic,plus,premium'];
    protected array $with = ['members','sessions'];
}
