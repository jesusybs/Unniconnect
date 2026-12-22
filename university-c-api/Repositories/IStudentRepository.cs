using university_c_api.Models;

namespace university_c_api.Repositories;

/// <summary>
/// Contrato del Patrón Repository (DIP) para desacoplar la lógica de negocio
/// de Entity Framework Core / SQLite.
/// </summary>
public interface IStudentRepository
{
    Task<List<StudentRecord>> FindAllAsync();
    Task<List<StudentRecord>> FindByIdentityAsync(string numberIdentify);
    Task<StudentRecord?> FindByCodeAsync(string estCode);
    Task<List<StudentRecord>> FindActiveAsync();
}
