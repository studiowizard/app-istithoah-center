<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Screening extends Model
{
    protected $table = 'screenings';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'filled_by', 'source', 'answers', 'scores', 'overall_score',
        'category', 'recommendation', 'flags', 'follow_up_status', 'follow_up_notes', 'assessed_at'];
    protected $casts = ['answers' => 'array', 'scores' => 'array', 'flags' => 'array', 'assessed_at' => 'date'];
    public function member() { return $this->belongsTo(Member::class); }
    public function filler() { return $this->belongsTo(User::class, 'filled_by'); }
}
