<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReportCard extends Model
{
    protected $table = 'report_cards';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'period', 'assessed_at', 'score_wal_aafiyah', 'score_bilbarokah', 'score_fii_amanillah', 'score_al_mabrur', 'recommendation', 'assessor', 'notes'];
    protected $casts = ['assessed_at' => 'date'];
    public function member() { return $this->belongsTo(Member::class); }
}
