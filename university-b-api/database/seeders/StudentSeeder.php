<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Student;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $students = [
            [
                'student_code' => 'UCB-2026-501',
                'identity_number' => '8145210SC',
                'first_name' => 'Carlos',
                'last_name' => 'Perez',
                'program' => 'Systems Engineering',
                'academic_level' => 3,
                'gpa' => 17,
                'academic_status' => 1,
            ],
            [
                'student_code' => 'UCB-2026-502',
                'identity_number' => '8451209SC',
                'first_name' => 'Andrea',
                'last_name' => 'Suarez',
                'program' => 'Business Administration',
                'academic_level' => 2,
                'gpa' => 18,
                'academic_status' => 1,
            ],
            [
                'student_code' => 'UCB-2026-503',
                'identity_number' => '7123498SC',
                'first_name' => 'Miguel',
                'last_name' => 'Fernandez',
                'program' => 'Industrial Engineering',
                'academic_level' => 4,
                'gpa' => 14,
                'academic_status' => 0,
            ],
            [
                'student_code' => 'UCB-2026-504',
                'identity_number' => '8876123SC',
                'first_name' => 'Sofia',
                'last_name' => 'Mendez',
                'program' => 'Systems Engineering',
                'academic_level' => 5,
                'gpa' => 19,
                'academic_status' => 2,
            ],
        ];

        foreach ($students as $student) {
            Student::updateOrCreate(
                ['student_code' => $student['student_code']],
                $student
            );
        }
    }
}
