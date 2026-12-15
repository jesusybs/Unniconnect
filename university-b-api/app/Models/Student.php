<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Eloquent model representing a student in Universidad B (English nomenclature, GPA 0-20).
 */
class Student extends Model
{
    public const STATUS_ACTIVE = 1;
    public const STATUS_INACTIVE = 2;
    public const STATUS_GRADUATED = 3;

    protected $table = 'students';

    protected $fillable = [
        'student_code',
        'identity_number',
        'first_name',
        'last_name',
        'program',
        'academic_level',
        'gpa',
        'academic_status',
    ];

    protected $casts = [
        'academic_level' => 'integer',
        'gpa' => 'float',
        'academic_status' => 'integer',
    ];
}
