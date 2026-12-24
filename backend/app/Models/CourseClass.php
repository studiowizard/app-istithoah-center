<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CourseClass extends Model
{
    protected $table = 'classes';
    protected $guarded = ['id'];
    protected $hidden = ['service_package'];
    protected $fillable = ['name', 'type', 'pillar', 'focus', 'mentor', 'rombongan_id', 'capacity', 'schedule', 'location', 'status'];
    public function members() { return $this->belongsToMany(Member::class, 'class_members'); }
    public function sessions() { return $this->hasMany(ClassSession::class, 'class_id'); }
}
