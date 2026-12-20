<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceQueue extends Model
{
    protected $table = 'service_queue';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'partner_id', 'service_type', 'queue_number', 'scheduled_date', 'session_time', 'location', 'status', 'registration_fee_recorded'];
    protected $casts = ['scheduled_date' => 'date', 'registration_fee_recorded' => 'boolean'];
    public function member() { return $this->belongsTo(Member::class); }
    public function partner() { return $this->belongsTo(Partner::class); }
}
