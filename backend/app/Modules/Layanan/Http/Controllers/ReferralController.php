<?php

namespace App\Modules\Layanan\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Modules\Layanan\Http\Controllers\Concerns\PartnerScoped;
use App\Models\Referral;

class ReferralController extends CrudController
{
    use PartnerScoped;

    protected array $partnerUpdateFields = ['result', 'pic'];
    protected string $model = Referral::class;
    protected array $rules = ['member_id'=>'required|exists:members,id','partner_id'=>'required|exists:partners,id','parent_referral_id'=>'nullable|exists:referrals,id','origin'=>'nullable|string','reason_category'=>'nullable|string','referred_at'=>'nullable|date','scheduled_at'=>'nullable|date','status'=>'nullable|string','result'=>'nullable|string','pic'=>'nullable|string'];
    protected array $with = ['member','partner'];
}
