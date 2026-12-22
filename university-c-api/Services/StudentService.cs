using university_c_api.Models;
using university_c_api.Repositories;

namespace university_c_api.Services;

public class StudentService
{
    private readonly IStudentRepository _repository;

    public StudentService(IStudentRepository repository)
    {
        _repository = repository;
    }

    public Task<List<StudentRecord>> GetAllAsync() => _repository.FindAllAsync();

    public Task<List<StudentRecord>> GetActiveAsync() => _repository.FindActiveAsync();

    public Task<List<StudentRecord>> GetByIdentityAsync(string ci) => _repository.FindByIdentityAsync(ci);

    public Task<StudentRecord?> GetByCodeAsync(string code) => _repository.FindByCodeAsync(code);

    public async Task<object?> VerifyEnrollmentAsync(string code)
    {
        var student = await _repository.FindByCodeAsync(code);
        if (student is null) return null;

        return new
        {
            est_code = student.EstCode,
            status_code = student.StatusCode,
            valid = student.StatusCode == "VIGENTE",
        };
    }
}
