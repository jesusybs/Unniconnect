using Microsoft.EntityFrameworkCore;
using university_c_api.Data;
using university_c_api.Models;

namespace university_c_api.Repositories;

public class EfStudentRepository : IStudentRepository
{
    private readonly UniversityCDbContext _context;

    public EfStudentRepository(UniversityCDbContext context)
    {
        _context = context;
    }

    public Task<List<StudentRecord>> FindAllAsync()
    {
        return _context.Students.AsNoTracking().ToListAsync();
    }

    public Task<List<StudentRecord>> FindByIdentityAsync(string numberIdentify)
    {
        return _context.Students
            .AsNoTracking()
            .Where(s => s.NumberIdentify == numberIdentify)
            .ToListAsync();
    }

    public Task<StudentRecord?> FindByCodeAsync(string estCode)
    {
        return _context.Students
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.EstCode == estCode);
    }

    public Task<List<StudentRecord>> FindActiveAsync()
    {
        return _context.Students
            .AsNoTracking()
            .Where(s => s.StatusCode == "VIGENTE")
            .ToListAsync();
    }
}
