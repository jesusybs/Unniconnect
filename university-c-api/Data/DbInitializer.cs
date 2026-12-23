using university_c_api.Models;

namespace university_c_api.Data;

public static class DbInitializer
{
    public static void Seed(UniversityCDbContext context)
    {
        context.Database.EnsureCreated();

        if (context.Students.Any())
        {
            return;
        }

        var students = new List<StudentRecord>
        {
            new()
            {
                EstCode = "UPDS-2026-001",
                NumberIdentify = "8145210SC",
                FirstName = "Carlos",
                LastName = "Perez",
                Program = "Ing. en Sistemas",
                Semester = 8,
                FinalScore = 88.5,
                StatusCode = "VIGENTE",
            },
            new()
            {
                EstCode = "UPDS-2026-002",
                NumberIdentify = "4545448SC",
                FirstName = "Jose",
                LastName = "Martinez",
                Program = "Ing. en Sistemas",
                Semester = 6,
                FinalScore = 91.0,
                StatusCode = "VIGENTE",
            },
            new()
            {
                EstCode = "UPDS-2026-003",
                NumberIdentify = "7741205SC",
                FirstName = "Maria",
                LastName = "Lopez",
                Program = "Derecho",
                Semester = 4,
                FinalScore = 79.0,
                StatusCode = "VIGENTE",
            },
            new()
            {
                EstCode = "UPDS-2026-004",
                NumberIdentify = "6890312SC",
                FirstName = "Diego",
                LastName = "Arias",
                Program = "Ingenieria Comercial",
                Semester = 9,
                FinalScore = 94.0,
                StatusCode = "VIGENTE",
            },
            new()
            {
                EstCode = "UPDS-2026-005",
                NumberIdentify = "9124580SC",
                FirstName = "Valeria",
                LastName = "Mendieta",
                Program = "Ingenieria de Sistemas",
                Semester = 10,
                FinalScore = 95.5,
                StatusCode = "EGRESADO",
            },
            new()
            {
                EstCode = "UPDS-2026-006",
                NumberIdentify = "5412098SC",
                FirstName = "Jorge",
                LastName = "Salazar",
                Program = "Ingenieria Industrial",
                Semester = 3,
                FinalScore = 62.0,
                StatusCode = "SUSPENDIDO",
            },
        };

        context.Students.AddRange(students);
        context.SaveChanges();
    }
}
