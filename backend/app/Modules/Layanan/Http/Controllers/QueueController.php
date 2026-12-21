<?php

namespace App\Modules\Layanan\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Modules\Layanan\Http\Controllers\Concerns\PartnerScoped;
use App\Models\ServiceQueue;

class QueueController extends CrudController
{
    use PartnerScoped;

    protected string $model = ServiceQueue::class;
    protected array $rules = ['member_id'=>'required|exists:members,id','partner_id'=>'nullable|exists:partners,id','service_type'=>'required|string','scheduled_date'=>'required|date','session_time'=>'nullable|string','location'=>'nullable|string','status'=>'nullable|string'];
    protected array $with = ['member','partner'];
}
