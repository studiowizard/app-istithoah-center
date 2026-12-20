<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Partner extends Model
{
    protected $table = 'partners';
    protected $guarded = ['id'];
    protected $fillable = ['name', 'tier', 'address', 'kecamatan', 'pic', 'phone', 'services', 'service_hours', 'cooperation_status', 'notes'];
    public function referrals() { return $this->hasMany(Referral::class); }
}
