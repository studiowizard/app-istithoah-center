<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rombongan extends Model
{
    protected $table = 'rombongan';
    protected $guarded = ['id'];
    protected $hidden = ['service_package'];
    protected $fillable = ['name', 'code', 'wali_kelas', 'kecamatan', 'kbihu', 'estimated_departure_year', 'capacity', 'schedule', 'location', 'status'];
    public function members() { return $this->hasMany(Member::class); }
}
