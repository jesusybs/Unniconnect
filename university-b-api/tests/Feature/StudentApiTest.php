<?php

namespace Tests\Feature;

use App\Models\Student;
use Database\Seeders\StudentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(StudentSeeder::class);
    }

    public function test_lists_all_students(): void
    {
        $response = $this->getJson('/api/students');

        $response->assertStatus(200)
            ->assertJsonCount(5)
            ->assertJsonFragment([
                'student_code' => 'UCB10',
                'identity_number' => '4545448SC',
                'first_name' => 'Jose',
                'last_name' => 'Martinez',
                'program' => 'System Engineering',
                'academic_level' => 3,
                'academic_status' => Student::STATUS_ACTIVE,
            ]);
    }

    public function test_lists_only_active_students(): void
    {
        $response = $this->getJson('/api/students/active');

        $response->assertStatus(200)
            ->assertJsonCount(3);
    }

    public function test_finds_student_by_identity_number(): void
    {
        $response = $this->getJson('/api/students/document/4545448SC');

        $response->assertStatus(200)
            ->assertJsonFragment(['student_code' => 'UCB10']);
    }

    public function test_validates_active_student_code(): void
    {
        $response = $this->getJson('/api/students/validate/UCB10');

        $response->assertStatus(200)
            ->assertJson([
                'student_code' => 'UCB10',
                'full_name' => 'Jose Martinez',
                'academic_status' => Student::STATUS_ACTIVE,
                'is_valid' => true,
            ]);
    }

    public function test_validates_inactive_student_code_as_not_valid(): void
    {
        $response = $this->getJson('/api/students/validate/UCB12');

        $response->assertStatus(200)
            ->assertJson([
                'student_code' => 'UCB12',
                'academic_status' => Student::STATUS_INACTIVE,
                'is_valid' => false,
            ]);
    }

    public function test_creates_new_student_with_valid_gpa_scale(): void
    {
        $payload = [
            'student_code' => 'UCB99',
            'identity_number' => '9988776SC',
            'first_name' => 'Elena',
            'last_name' => 'Rojas',
            'program' => 'Data Science',
            'academic_level' => 6,
            'gpa' => 18.75,
            'academic_status' => Student::STATUS_ACTIVE,
        ];

        $response = $this->postJson('/api/students', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment(['student_code' => 'UCB99']);
    }

    public function test_rejects_gpa_outside_0_to_20_scale(): void
    {
        $payload = [
            'student_code' => 'UCB100',
            'identity_number' => '1122334SC',
            'first_name' => 'Marco',
            'last_name' => 'Diaz',
            'program' => 'Law',
            'academic_level' => 2,
            'gpa' => 25,
        ];

        $this->postJson('/api/students', $payload)
            ->assertStatus(422);
    }
}
