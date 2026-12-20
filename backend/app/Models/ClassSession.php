<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClassSession extends Model
{
    protected $table = 'class_sessions';
    protected $guarded = ['id'];
    protected $fillable = ['class_id', 'sequence', 'pillar', 'title', 'instructor', 'starts_at', 'location', 'status'];
    protected $casts = ['starts_at' => 'datetime'];
    public function courseClass() { return $this->belongsTo(CourseClass::class, 'class_id'); }
    public function attendances() { return $this->hasMany(Attendance::class, 'session_id'); }
}
