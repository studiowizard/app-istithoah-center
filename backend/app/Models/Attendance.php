<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    protected $table = 'attendance';
    protected $guarded = ['id'];
    protected $fillable = ['session_id', 'member_id', 'status', 'checked_in_at', 'method'];
    protected $casts = ['checked_in_at' => 'datetime'];
    public function member() { return $this->belongsTo(Member::class); }
    public function session() { return $this->belongsTo(ClassSession::class, 'session_id'); }
}
