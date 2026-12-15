<?php

namespace Database\Seeders;

use App\Models\Student;
use Illuminate\Database\Seeder;

class StudentSeeder extends Seeder
{
    /**
     * Seed sample academic records for Universidad B following CLASES.drawio nomenclature.
     */
    public function run(): void
    {
        $students = [
            [
                'student_code' => 'UCB10',
                'identity_number' => '4545448SC',
                'first_name' => 'Jose',
                'last_name' => 'Martinez',
                'program' => 'System Engineering',
                'academic_level' => 3,
                'gpa' => 17.0,
                'academic_status' => Student::STATUS_ACTIVE,
            ],
            [
                'student_code' => 'UCB11',
                'identity_number' => '5612349SC',
                'first_name' => 'Maria',
                'last_name' => 'Gomez',
                'program' => 'Software Engineering',
                'academic_level' => 5,
                'gpa' => 18.5,
                'academic_status' => Student::STATUS_ACTIVE,
            ],
            [
                'student_code' => 'UCB12',
                'identity_number' => '6723450SC',
                'first_name' => 'Luis',
                'last_name' => 'Fernandez',
                'program' => 'Business Administration',
                'academic_level' => 4,
                'gpa' => 13.5,
                'academic_status' => Student::STATUS_INACTIVE,
            ],
            [
                'student_code' => 'UCB13',
                'identity_number' => '7834561SC',
                'first_name' => 'Ana',
                'last_name' => 'Torrico',
                'program' => 'Civil Engineering',
                'academic_level' => 10,
                'gpa' => 19.2,
                'academic_status' => Student::STATUS_GRADUATED,
            ],
            [
                'student_code' => 'UCB14',
                'identity_number' => '8945672SC',
                'first_name' => 'Pedro',
                'last_name' => 'Salazar',
                'program' => 'Law',
                'academic_level' => 7,
                'gpa' => 15.8,
                'academic_status' => Student::STATUS_ACTIVE,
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
