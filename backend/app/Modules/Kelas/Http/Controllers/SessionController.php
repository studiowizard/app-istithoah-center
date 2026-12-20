<?php

namespace App\Modules\Kelas\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\ClassSession;

class SessionController extends CrudController
{
    protected string $model = ClassSession::class;
    protected array $rules = ['class_id'=>'required|exists:classes,id','sequence'=>'nullable|integer','pillar'=>'nullable|string','title'=>'required|string','instructor'=>'nullable|string','starts_at'=>'nullable|date','location'=>'nullable|string','status'=>'nullable|string'];
    protected array $with = [];
}
