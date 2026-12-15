<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    /**
     * GET /api/students
     */
    public function index(): JsonResponse
    {
        return response()->json(Student::all());
    }

    /**
     * GET /api/students/active
     */
    public function active(): JsonResponse
    {
        $students = Student::where('academic_status', Student::STATUS_ACTIVE)->get();

        return response()->json($students);
    }

    /**
     * GET /api/students/document/{identityNumber}
     */
    public function findByDocument(string $identityNumber): JsonResponse
    {
        $normalized = trim($identityNumber);
        $students = Student::where('identity_number', $normalized)->get();

        if ($students->isEmpty()) {
            return response()->json([
                'message' => 'Student not found for identity_number: ' . $normalized,
            ], 404);
        }

        return response()->json($students);
    }

    /**
     * GET /api/students/validate/{studentCode}
     */
    public function validateEnrollment(string $studentCode): JsonResponse
    {
        $normalized = trim($studentCode);
        $student = Student::where('student_code', $normalized)->first();

        if (!$student) {
            return response()->json([
                'message' => 'Student code not found: ' . $normalized,
            ], 404);
        }

        return response()->json([
            'student_code' => $student->student_code,
            'full_name' => $student->first_name . ' ' . $student->last_name,
            'program' => $student->program,
            'academic_level' => $student->academic_level,
            'academic_status' => $student->academic_status,
            'is_valid' => $student->academic_status === Student::STATUS_ACTIVE,
        ]);
    }

    /**
     * GET /api/students/{id}
     */
    public function show(int $id): JsonResponse
    {
        $student = Student::find($id);

        if (!$student) {
            return response()->json([
                'message' => 'Student not found',
            ], 404);
        }

        return response()->json($student);
    }

    /**
     * POST /api/students
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_code' => ['required', 'string', 'max:30', 'unique:students,student_code'],
            'identity_number' => ['required', 'string', 'max:30'],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'program' => ['required', 'string', 'max:150'],
            'academic_level' => ['required', 'integer', 'min:1', 'max:12'],
            'gpa' => ['required', 'numeric', 'min:0', 'max:20'],
            'academic_status' => ['sometimes', 'integer', 'in:1,2,3'],
        ]);

        $student = Student::create($validated);

        return response()->json($student, 201);
    }
}
