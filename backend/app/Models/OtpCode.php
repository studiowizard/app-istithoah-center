<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OtpCode extends Model
{
    protected $table = 'otp_codes';
    protected $guarded = ['id'];
    protected $fillable = ['whatsapp', 'code_hash', 'expires_at', 'consumed_at'];
    protected $hidden = ['code_hash'];
    protected $casts = ['expires_at' => 'datetime', 'consumed_at' => 'datetime'];
}
