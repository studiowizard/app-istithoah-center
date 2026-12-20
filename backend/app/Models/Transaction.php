<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $table = 'transactions';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'invoice_id', 'type', 'amount', 'direction', 'description', 'occurred_at'];
    protected $casts = ['occurred_at' => 'date'];
    public function member() { return $this->belongsTo(Member::class); }
}
