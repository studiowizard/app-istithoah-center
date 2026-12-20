<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    protected $table = 'invoices';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'invoice_number', 'components', 'total', 'due_date', 'status', 'provider', 'provider_reference', 'payment_link_url', 'paid_at', 'notes'];
    protected $casts = ['components' => 'array', 'due_date' => 'date', 'paid_at' => 'datetime'];
    public function member() { return $this->belongsTo(Member::class); }
}
